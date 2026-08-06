precision highp float;
uniform vec3 uBaseColor;
uniform float uFlakeStrength;
varying vec3 vNormal;
varying vec3 vViewPosition;

float sparkle(vec3 p) {
  return fract(sin(dot(p, vec3(12.9898, 78.233, 45.164))) * 43758.5453);
}

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(-vViewPosition);
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 4.0);
  float flake = step(0.985, sparkle(floor(vViewPosition * 180.0))) * uFlakeStrength;
  vec3 color = uBaseColor + fresnel * 0.16 + flake;
  gl_FragColor = vec4(color, 1.0);
}
