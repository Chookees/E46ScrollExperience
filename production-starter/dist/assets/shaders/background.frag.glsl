precision highp float;
uniform vec3 uColor;
uniform float uTime;
uniform vec2 uResolution;
varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

void main() {
  vec2 uv = vUv;
  vec2 p = uv - 0.5;
  float vignette = smoothstep(0.92, 0.18, length(p * vec2(1.0, 0.82)));
  float horizon = smoothstep(0.0, 0.85, uv.y);
  float grain = (hash(gl_FragCoord.xy + uTime) - 0.5) * 0.035;
  vec3 base = uColor * mix(0.24, 0.72, horizon);
  base *= mix(0.55, 1.0, vignette);
  base += grain;
  gl_FragColor = vec4(base, 1.0);
}
