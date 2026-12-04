import { foundryPalettes, type FormMesh, type FoundryView } from "@/lib/form-foundry";

const vertexSource = `
attribute vec3 aPosition;
attribute vec3 aNormal;
uniform vec3 uCenter;
uniform float uRadius;
uniform float uHalfHeight;
uniform vec2 uAngles;
uniform float uAspect;
uniform float uZoom;
uniform float uOrtho;
varying vec3 vNormal;
varying vec3 vEye;
varying float vHeight;
vec3 rotate(vec3 p) {
  float a=uAngles.x,b=uAngles.y;
  vec3 q=vec3(cos(a)*p.x+sin(a)*p.z,p.y,-sin(a)*p.x+cos(a)*p.z);
  return vec3(q.x,cos(b)*q.y-sin(b)*q.z,sin(b)*q.y+cos(b)*q.z);
}
void main() {
  vec3 p=rotate((aPosition-uCenter)/uRadius);
  vec3 eye=p-vec3(0.0,0.0,4.2);
  vNormal=rotate(aNormal); vEye=eye;
  vHeight=(aPosition.y-uCenter.y)/uHalfHeight;
  if(uOrtho>0.5) gl_Position=vec4(eye.x*uZoom*0.82/uAspect,eye.y*uZoom*0.82,-2.0*eye.z/19.9-20.1/19.9,1.0);
  else gl_Position=vec4(eye.x*uZoom*2.7/uAspect,eye.y*uZoom*2.7,-20.1*eye.z/19.9-4.0/19.9,-eye.z);
}`;
const fragmentSource = `
precision mediump float;
uniform vec3 uColour;
uniform vec3 uLight;
uniform float uCut;
uniform float uWire;
varying vec3 vNormal;
varying vec3 vEye;
varying float vHeight;
void main() {
  if(vHeight>uCut) discard;
  vec3 n=normalize(vNormal); if(!gl_FrontFacing) n=-n;
  vec3 eye=normalize(-vEye), light=normalize(uLight);
  float diffuse=max(0.0,dot(n,light));
  float specular=pow(max(0.0,dot(n,normalize(light+eye))),40.0);
  float rim=pow(1.0-max(0.0,dot(n,eye)),3.0);
  vec3 colour=uColour*(0.24+0.72*diffuse)+vec3(0.65)*specular+uColour*rim*0.16;
  if(uWire>0.5) colour=uColour*0.44;
  gl_FragColor=vec4(colour,1.0);
}`;
export type FormRenderer = { draw: (view: FoundryView, fitRadius: number, width: number, height: number) => void; dispose: () => void };
export function createFormRenderer(canvas: HTMLCanvasElement, mesh: FormMesh): FormRenderer | null {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: true, preserveDrawingBuffer: true });
  if (!gl || gl.isContextLost()) return null;
  const shaders: WebGLShader[] = [], buffers: WebGLBuffer[] = [];
  let program: WebGLProgram | null = null, disposed = false;
  function dispose() {
    if (disposed) return;
    disposed = true;
    if (gl!.isContextLost()) return;
    buffers.forEach(buffer => gl!.deleteBuffer(buffer)); shaders.forEach(shader => gl!.deleteShader(shader)); if (program) gl!.deleteProgram(program);
  }
  try {
    const compile = (kind: number, source: string) => {
      const shader = gl.createShader(kind); if (!shader) throw new Error("Shader unavailable"); shaders.push(shader);
      gl.shaderSource(shader, source); gl.compileShader(shader); if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error("Shader could not compile"); return shader;
    };
    program = gl.createProgram(); if (!program) throw new Error("Program unavailable");
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexSource)); gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSource)); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("Program could not link");
    const makeBuffer = (target: number, values: Float32Array | Uint16Array) => {
      const buffer = gl.createBuffer(); if (!buffer) throw new Error("Buffer unavailable"); buffers.push(buffer); gl.bindBuffer(target, buffer); gl.bufferData(target, values, gl.STATIC_DRAW); return buffer;
    };
    const vertices = new Float32Array(mesh.vertices.flatMap((point, i) => [...point, ...mesh.normals[i]]));
    const vertexBuffer = makeBuffer(gl.ARRAY_BUFFER, vertices), faceBuffer = makeBuffer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(mesh.faces.flat())), edgeBuffer = makeBuffer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(mesh.edges.flat()));
    const position = gl.getAttribLocation(program, "aPosition"), normal = gl.getAttribLocation(program, "aNormal");
    const names = ["uCenter", "uRadius", "uHalfHeight", "uAngles", "uAspect", "uZoom", "uOrtho", "uColour", "uLight", "uCut", "uWire"];
    const uniforms = Object.fromEntries(names.map(name => [name, gl.getUniformLocation(program!, name)]));
    return {
      draw(view, fitRadius, width, height) {
        if (disposed || gl.isContextLost()) return;
        if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
        gl.viewport(0, 0, width, height); gl.clearColor(16 / 255, 35 / 255, 44 / 255, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
        gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 24, 0);
        gl.enableVertexAttribArray(normal); gl.vertexAttribPointer(normal, 3, gl.FLOAT, false, 24, 12);
        gl.uniform3fv(uniforms.uCenter, mesh.bounds.center); gl.uniform1f(uniforms.uRadius, fitRadius); gl.uniform1f(uniforms.uHalfHeight, mesh.bounds.size[1] / 2);
        gl.uniform2f(uniforms.uAngles, view.yaw * Math.PI / 180, view.pitch * Math.PI / 180);
        gl.uniform1f(uniforms.uAspect, width / height); gl.uniform1f(uniforms.uZoom, view.zoom / 100); gl.uniform1f(uniforms.uOrtho, +view.ortho);
        gl.uniform3fv(uniforms.uColour, foundryPalettes[view.palette].rgb);
        const angle = view.light * Math.PI / 180; gl.uniform3f(uniforms.uLight, Math.cos(angle), .85, Math.sin(angle));
        gl.uniform1f(uniforms.uCut, view.slice ? view.cut / 100 : 2); gl.uniform1f(uniforms.uWire, 0);
        gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 1); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, faceBuffer); gl.drawElements(gl.TRIANGLES, mesh.faces.length * 3, gl.UNSIGNED_SHORT, 0); gl.disable(gl.POLYGON_OFFSET_FILL);
        if (view.wire) { gl.uniform1f(uniforms.uWire, 1); gl.depthFunc(gl.LEQUAL); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, edgeBuffer); gl.drawElements(gl.LINES, mesh.edges.length * 2, gl.UNSIGNED_SHORT, 0); gl.depthFunc(gl.LESS); }
      },
      dispose,
    };
  } catch { dispose(); return null; }
}
