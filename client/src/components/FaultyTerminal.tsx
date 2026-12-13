import { useEffect, useRef } from 'react';

interface FaultyTerminalProps {
  className?: string;
}

const VERTEX_SHADER = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 v_uv;
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform vec2 u_mouse;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  // Crisp terminal glyph matrix with deliberate wave cadence
  float cellGlyph(vec2 cellUv, float seed, float t) {
    vec2 grid = floor(cellUv * 4.0);
    float slowTick = floor(t * 0.38 + seed * 5.0);
    float bit = hash(grid + floor(seed * 19.0) + slowTick);
    float border = step(0.16, cellUv.x) * step(cellUv.x, 0.84) * step(0.16, cellUv.y) * step(cellUv.y, 0.84);
    float subMask = step(0.52, bit);
    return border * subMask;
  }

  void main() {
    vec2 uv = v_uv;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);

    // Subtle CRT lens curve
    vec2 centered = uv - 0.5;
    float distSq = dot(centered, centered);
    vec2 curvedUv = centered * (1.0 + distSq * 0.11) + 0.5;

    // Rare, subtle 1-frame VHS tracking glitch every ~6 seconds
    float glitchWindow = fract(u_time / 6.0);
    float isGlitch = step(0.988, glitchWindow);
    float glitchBand = step(0.25, fract(curvedUv.y * 3.7 + u_time * 1.9));
    curvedUv.x += (hash(vec2(floor(curvedUv.y * 40.0), floor(u_time * 24.0))) - 0.5) * 0.026 * isGlitch * glitchBand;

    // Localized bright phosphor cursor trail aura
    vec2 mouseDelta = curvedUv - u_mouse;
    mouseDelta.x *= aspect;
    float mouseDist = length(mouseDelta);
    float mouseAura = exp(-mouseDist * 4.6);

    // Crisp outer phosphor field (outer 70% alive, center calm shadow pocket)
    float cols = mix(34.0, 62.0, clamp((u_resolution.x - 360.0) / 1080.0, 0.0, 1.0));
    float rows = cols / max(aspect, 0.5) * 0.62;
    vec2 gridPos = curvedUv * vec2(cols, rows);
    vec2 cellId = floor(gridPos);
    vec2 cellUv = fract(gridPos);

    float cellRand = hash(cellId);
    float wave = sin(cellId.x * 0.14 + u_time * 0.55) * cos(cellId.y * 0.18 - u_time * 0.42);
    float activity = smoothstep(-0.25, 0.85, wave + (cellRand - 0.5) * 0.85);
    float glyph = cellGlyph(cellUv, cellRand, u_time);

    // Sculptural center noir shadow vignette keeping title zone razor-legible
    float radialDist = length(centered * vec2(1.05, 1.35));
    float outerFieldMask = smoothstep(0.18, 0.56, radialDist);

    // High-contrast chiaroscuro phosphor luminance (#707070 to #DCDCDC around outer 70%)
    float outerLum = glyph * (0.28 + activity * 0.56) * outerFieldMask;
    float cursorLum = glyph * mouseAura * 0.72 + mouseAura * 0.08;
    float humBar = exp(-abs(fract(curvedUv.y - u_time * 0.05) - 0.5) * 30.0) * 0.08 * outerFieldMask;

    float edgeFade = smoothstep(1.02, 0.28, length(centered * vec2(0.95, 1.02)));
    float lum = clamp((outerLum + cursorLum + humBar) * edgeFade, 0.0, 1.0);

    vec3 deepBlack = vec3(0.020, 0.020, 0.020);     // #050505
    vec3 midAsh = vec3(0.439, 0.439, 0.439);        // #707070
    vec3 crispSilver = vec3(0.863, 0.863, 0.863);   // #DCDCDC

    vec3 color = mix(deepBlack, midAsh, smoothstep(0.03, 0.42, lum));
    color = mix(color, crispSilver, smoothstep(0.42, 0.92, lum));

    float inBounds = step(0.0, curvedUv.x) * step(curvedUv.x, 1.0) * step(0.0, curvedUv.y) * step(curvedUv.y, 1.0);
    color = mix(deepBlack, color, inBounds);

    gl_FragColor = vec4(color, 1.0);
  }
`;

export function FaultyTerminal({ className = '' }: FaultyTerminalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let rafId = 0;
    let disposed = false;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const mouse = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 };

    const updateSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      mouse.targetX = (e.clientX - rect.left) / rect.width;
      mouse.targetY = 1.0 - (e.clientY - rect.top) / rect.height;
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
    });

    if (gl) {
      const compileShader = (type: number, source: string): WebGLShader | null => {
        const shader = gl.createShader(type);
        if (!shader) return null;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          gl.deleteShader(shader);
          return null;
        }
        return shader;
      };

      const vShader = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
      const fShader = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);

      if (vShader && fShader) {
        const program = gl.createProgram();
        if (program) {
          gl.attachShader(program, vShader);
          gl.attachShader(program, fShader);
          gl.linkProgram(program);

          if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
            const positionBuffer = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
            gl.bufferData(
              gl.ARRAY_BUFFER,
              new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
              gl.STATIC_DRAW,
            );

            const posLoc = gl.getAttribLocation(program, 'a_position');
            const timeLoc = gl.getUniformLocation(program, 'u_time');
            const resLoc = gl.getUniformLocation(program, 'u_resolution');
            const mouseLoc = gl.getUniformLocation(program, 'u_mouse');

            gl.useProgram(program);
            gl.enableVertexAttribArray(posLoc);
            gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

            const startTime = performance.now();

            const renderGl = (now: number) => {
              if (disposed) return;
              updateSize();
              mouse.x += (mouse.targetX - mouse.x) * 0.08;
              mouse.y += (mouse.targetY - mouse.y) * 0.08;

              gl.viewport(0, 0, canvas.width, canvas.height);
              gl.uniform1f(timeLoc, reducedMotion ? 0 : (now - startTime) * 0.001);
              gl.uniform2f(resLoc, canvas.width, canvas.height);
              gl.uniform2f(mouseLoc, mouse.x, mouse.y);
              gl.drawArrays(gl.TRIANGLES, 0, 6);

              if (!reducedMotion) {
                rafId = window.requestAnimationFrame(renderGl);
              }
            };

            rafId = window.requestAnimationFrame(renderGl);

            return () => {
              disposed = true;
              window.cancelAnimationFrame(rafId);
              window.removeEventListener('resize', updateSize);
              window.removeEventListener('pointermove', onPointerMove);
              gl.deleteBuffer(positionBuffer);
              gl.deleteShader(vShader);
              gl.deleteShader(fShader);
              gl.deleteProgram(program);
            };
          }
          gl.deleteProgram(program);
        }
        gl.deleteShader(vShader);
        gl.deleteShader(fShader);
      }
    }

    // 2D Canvas fallback preserving crisp outer phosphor field
    const ctx = canvas.getContext('2d');
    const glyphs = ['0', '1', ':', '/', '+', '-', '#'];
    const startTime = performance.now();

    const render2d = (now: number) => {
      if (disposed || !ctx) return;
      updateSize();
      const t = reducedMotion ? 0 : (now - startTime) * 0.001;
      const w = canvas.width;
      const h = canvas.height;

      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, w, h);

      const cell = Math.max(20, Math.floor(w / 48));
      ctx.font = `${Math.floor(cell * 0.58)}px monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let y = cell / 2; y < h; y += cell) {
        for (let x = cell / 2; x < w; x += cell) {
          const nx = x / w;
          const ny = 1 - y / h;
          const centerDist = Math.hypot(nx - 0.5, (ny - 0.5) * 1.25);
          const outerMask = Math.max(0, Math.min(1, (centerDist - 0.18) / 0.35));
          const mouseD = Math.hypot(nx - mouse.targetX, ny - mouse.targetY);
          const pulse = Math.sin(nx * 8 + t * 0.6) * Math.cos(ny * 6 - t * 0.45);
          const alpha = Math.max(
            0.03,
            Math.min(0.68, (0.22 + pulse * 0.2) * outerMask + Math.exp(-mouseD * 4.5) * 0.5),
          );
          const glyphIndex = Math.floor(
            Math.abs(Math.sin(x * 12.9898 + y * 78.233 + Math.floor(t * 0.8))) * glyphs.length,
          );
          ctx.fillStyle = alpha > 0.4 ? `rgba(220,220,220,${alpha})` : `rgba(112,112,112,${alpha})`;
          ctx.fillText(glyphs[glyphIndex % glyphs.length] ?? '.', x, y);
        }
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(render2d);
      }
    };

    rafId = window.requestAnimationFrame(render2d);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return <canvas ref={canvasRef} className={`block h-full w-full ${className}`} aria-hidden="true" />;
}
