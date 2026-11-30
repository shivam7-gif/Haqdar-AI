"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { Color, Mesh, Program, Renderer, Triangle } from "ogl";

const VERT = `
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;
uniform float uTime;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform vec3 uColor3;
varying vec2 vUv;

void main() {
  float wave1 = sin(vUv.x * 3.0 + uTime * 0.4) * 0.5 + 0.5;
  float wave2 = cos(vUv.y * 2.5 - uTime * 0.3) * 0.5 + 0.5;
  vec3 col = mix(uColor1, uColor2, wave1);
  col = mix(col, uColor3, wave2 * 0.45);
  float mask = smoothstep(0.0, 0.85, 1.0 - abs(vUv.y - 0.5) * 1.4);
  gl_FragColor = vec4(col * mask * 0.42, 1.0);
}
`;

export default function Aurora() {
  const prefersReduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (prefersReduced || window.innerWidth < 768) return;
    const container = containerRef.current;
    if (!container) return;

    let rafId = 0;
    let renderer: Renderer | null = null;
    try {
      renderer = new Renderer({ alpha: true, dpr: 1 });
      const gl = renderer.gl;
      container.appendChild(gl.canvas);

      const resize = () => {
        if (!renderer || !container) return;
        renderer.setSize(container.clientWidth, container.clientHeight);
      };
      resize();
      window.addEventListener("resize", resize);

      const geometry = new Triangle(gl);
      const program = new Program(gl, {
        vertex: VERT,
        fragment: FRAG,
        uniforms: {
          uTime: { value: 0 },
          uColor1: { value: new Color("#BEFF00") },
          uColor2: { value: new Color("#FF7AC6") },
          uColor3: { value: new Color("#FF5A36") },
        },
      });
      const mesh = new Mesh(gl, { geometry, program });

      const update = (t: number) => {
        program.uniforms.uTime.value = t * 0.001;
        renderer?.render({ scene: mesh });
        rafId = requestAnimationFrame(update);
      };
      rafId = requestAnimationFrame(update);

      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener("resize", resize);
        if (gl.canvas.parentNode === container) {
          container.removeChild(gl.canvas);
        }
      };
    } catch {
      return;
    }
  }, [prefersReduced]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden opacity-80"
    />
  );
}
