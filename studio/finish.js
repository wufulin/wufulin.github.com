import * as T from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

// Estimate contact shadows from the scene depth in the same pass as the
// edge falloff and film grain. No normal buffer or second scene traversal.
export function finish(renderer, stage, camera) {
  const target = new T.WebGLRenderTarget(1, 1, {
    samples: Math.min(4, renderer.capabilities.maxSamples),
    colorSpace: T.SRGBColorSpace,
    depthTexture: new T.DepthTexture(1, 1),
  });
  const size = new T.Vector2();
  const material = new T.ShaderMaterial({
    uniforms: {
      image: { value: target.texture },
      depth: { value: target.depthTexture },
      inverseProjection: { value: camera.projectionMatrixInverse },
      lens: { value: 1 },
      ratio: { value: 1 },
    },
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      varying vec2 vUv;
      void main(){
        vUv = uv;
        gl_Position = vec4(position.xy, 0., 1.);
      }`,
    fragmentShader: `
      uniform sampler2D image, depth;
      uniform mat4 inverseProjection;
      uniform float lens, ratio;
      varying vec2 vUv;
      vec3 viewPosition(vec2 uv) {
        vec4 p = inverseProjection * vec4(uv*2.0-1.0, texture2D(depth,uv).r*2.0-1.0, 1.0);
        return p.xyz / p.w;
      }
      void main(){
        vec3 p = viewPosition(vUv);
        vec3 normal = normalize(cross(dFdx(p), dFdy(p)));
        float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
        float angle = grain * 1.35;
        vec2 spoke = vec2(cos(angle),sin(angle));
        vec2 radius = vec2(1./ratio,1.) * min(.096, .37 * lens / -p.z);
        float occlusion = 0.;
        for(int i=0; i<16; i++) {
          float r = (float(i)+.7)/16.;
          vec3 d = viewPosition(vUv + radius*spoke*r*r) - p;
          float len = max(.0001,length(d));
          occlusion += max(0., dot(d,normal)/len - .09) * (1.-smoothstep(.0,.44,len));
          spoke = mat2(-.73737,.67549,-.67549,-.73737)*spoke;
        }
        vec3 col = texture2D(image,vUv).rgb;
        col *= exp(-vec3(.258,.29,.255)*occlusion);
        vec2 v = (vUv-.5)*1.45;
        col *= 1.06 - .43*dot(v,v);
        gl_FragColor = vec4(col,1.);
        #include <colorspace_fragment>
        gl_FragColor.rgb += (grain-.5)*.023;
      }`,
  });
  const quad = new FullScreenQuad(material);
  return () => {
    renderer.getDrawingBufferSize(size);
    target.setSize(size.x, size.y);
    material.uniforms.ratio.value = camera.aspect;
    material.uniforms.lens.value = camera.projectionMatrix.elements[5] * 0.5;
    renderer.setRenderTarget(target);
    renderer.render(stage, camera);
    renderer.setRenderTarget(null);
    quad.render(renderer);
  };
}
