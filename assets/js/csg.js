(() => {
  const App = (window.App3D = window.App3D || {});

  const EPSILON = 1e-5;
  const COPLANAR = 0;
  const FRONT = 1;
  const BACK = 2;
  const SPANNING = 3;

  class Vec3 {
    constructor(x, y, z) { this.x = x; this.y = y; this.z = z; }
    clone() { return new Vec3(this.x, this.y, this.z); }
    negated() { return new Vec3(-this.x, -this.y, -this.z); }
    plus(a) { return new Vec3(this.x + a.x, this.y + a.y, this.z + a.z); }
    minus(a) { return new Vec3(this.x - a.x, this.y - a.y, this.z - a.z); }
    times(a) { return new Vec3(this.x * a, this.y * a, this.z * a); }
    dot(a) { return this.x * a.x + this.y * a.y + this.z * a.z; }
    lerp(a, t) { return this.plus(a.minus(this).times(t)); }
    length() { return Math.sqrt(this.dot(this)); }
    unit() { const l = this.length(); return l > 1e-12 ? this.times(1 / l) : new Vec3(0, 1, 0); }
    cross(a) {
      return new Vec3(
        this.y * a.z - this.z * a.y,
        this.z * a.x - this.x * a.z,
        this.x * a.y - this.y * a.x
      );
    }
  }

  class Vertex {
    constructor(pos, normal, uv) {
      this.pos = pos;
      this.normal = normal;
      this.uv = uv || [0, 0];
    }
    clone() {
      return new Vertex(this.pos.clone(), this.normal.clone(), [this.uv[0], this.uv[1]]);
    }
    flip() {
      this.normal = this.normal.negated();
    }
    interpolate(other, t) {
      return new Vertex(
        this.pos.lerp(other.pos, t),
        this.normal.lerp(other.normal, t).unit(),
        [
          this.uv[0] + (other.uv[0] - this.uv[0]) * t,
          this.uv[1] + (other.uv[1] - this.uv[1]) * t
        ]
      );
    }
  }

  class Plane {
    constructor(normal, w) {
      this.normal = normal;
      this.w = w;
    }
    static fromPoints(a, b, c) {
      const n = b.minus(a).cross(c.minus(a)).unit();
      return new Plane(n, n.dot(a));
    }
    clone() { return new Plane(this.normal.clone(), this.w); }
    flip() { this.normal = this.normal.negated(); this.w = -this.w; }
    splitPolygon(polygon, coplanarFront, coplanarBack, front, back) {
      let polygonType = 0;
      const types = [];
      for (let i = 0; i < polygon.vertices.length; i++) {
        const t = this.normal.dot(polygon.vertices[i].pos) - this.w;
        const type = t < -EPSILON ? BACK : (t > EPSILON ? FRONT : COPLANAR);
        polygonType |= type;
        types.push(type);
      }

      if (polygonType === COPLANAR) {
        (this.normal.dot(polygon.plane.normal) > 0 ? coplanarFront : coplanarBack).push(polygon);
      } else if (polygonType === FRONT) {
        front.push(polygon);
      } else if (polygonType === BACK) {
        back.push(polygon);
      } else {
        const f = [], b = [];
        for (let i = 0; i < polygon.vertices.length; i++) {
          const j = (i + 1) % polygon.vertices.length;
          const ti = types[i], tj = types[j];
          const vi = polygon.vertices[i], vj = polygon.vertices[j];
          if (ti !== BACK) f.push(vi);
          if (ti !== FRONT) b.push(ti !== BACK ? vi.clone() : vi);
          if ((ti | tj) === SPANNING) {
            const denom = this.normal.dot(vj.pos.minus(vi.pos));
            const t = Math.abs(denom) > 1e-12 ? (this.w - this.normal.dot(vi.pos)) / denom : 0.5;
            const v = vi.interpolate(vj, Math.max(0, Math.min(1, t)));
            f.push(v);
            b.push(v.clone());
          }
        }
        if (f.length >= 3) front.push(new Polygon(f));
        if (b.length >= 3) back.push(new Polygon(b));
      }
    }
  }

  class Polygon {
    constructor(vertices) {
      this.vertices = vertices;
      this.plane = Plane.fromPoints(vertices[0].pos, vertices[1].pos, vertices[2].pos);
    }
    clone() { return new Polygon(this.vertices.map(v => v.clone())); }
    flip() {
      this.vertices.reverse().forEach(v => v.flip());
      this.plane.flip();
    }
  }

  class BSPNode {
    constructor(polygons) {
      this.plane = null;
      this.front = null;
      this.back = null;
      this.polygons = [];
      if (polygons) this.build(polygons, 0);
    }
    clone() {
      const node = new BSPNode();
      node.plane = this.plane && this.plane.clone();
      node.front = this.front && this.front.clone();
      node.back = this.back && this.back.clone();
      node.polygons = this.polygons.map(p => p.clone());
      return node;
    }
    invert() {
      for (const p of this.polygons) p.flip();
      if (this.plane) this.plane.flip();
      if (this.front) this.front.invert();
      if (this.back) this.back.invert();
      const temp = this.front;
      this.front = this.back;
      this.back = temp;
    }
    clipPolygons(polygons) {
      if (!this.plane) return polygons.slice();
      let front = [], back = [];
      for (const p of polygons) {
        this.plane.splitPolygon(p, front, back, front, back);
      }
      if (this.front) front = this.front.clipPolygons(front);
      if (this.back) back = this.back.clipPolygons(back);
      else back = [];
      return front.concat(back);
    }
    clipTo(bsp) {
      this.polygons = bsp.clipPolygons(this.polygons);
      if (this.front) this.front.clipTo(bsp);
      if (this.back) this.back.clipTo(bsp);
    }
    allPolygons() {
      let polygons = this.polygons.slice();
      if (this.front) polygons = polygons.concat(this.front.allPolygons());
      if (this.back) polygons = polygons.concat(this.back.allPolygons());
      return polygons;
    }
    build(polygons, depth = 0) {
      if (!polygons.length) return;
      if (!this.plane) this.plane = polygons[0].plane.clone();
      const front = [], back = [];
      for (const p of polygons) {
        this.plane.splitPolygon(p, this.polygons, this.polygons, front, back);
      }
      if (depth > 96) {
        this.polygons.push(...front, ...back);
        return;
      }
      if (front.length) {
        if (!this.front) this.front = new BSPNode();
        this.front.build(front, depth + 1);
      }
      if (back.length) {
        if (!this.back) this.back = new BSPNode();
        this.back.build(back, depth + 1);
      }
    }
  }

  class CSG {
    constructor(polygons = []) {
      this.polygons = polygons;
    }
    clone() { return new CSG(this.polygons.map(p => p.clone())); }
    union(csg) {
      const a = new BSPNode(this.clone().polygons);
      const b = new BSPNode(csg.clone().polygons);
      a.clipTo(b);
      b.clipTo(a);
      b.invert();
      b.clipTo(a);
      b.invert();
      a.build(b.allPolygons());
      return new CSG(a.allPolygons());
    }
    subtract(csg) {
      const a = new BSPNode(this.clone().polygons);
      const b = new BSPNode(csg.clone().polygons);
      a.invert();
      a.clipTo(b);
      b.clipTo(a);
      b.invert();
      b.clipTo(a);
      b.invert();
      a.build(b.allPolygons());
      a.invert();
      return new CSG(a.allPolygons());
    }
    intersect(csg) {
      const a = new BSPNode(this.clone().polygons);
      const b = new BSPNode(csg.clone().polygons);
      a.invert();
      b.clipTo(a);
      b.invert();
      a.clipTo(b);
      b.clipTo(a);
      a.build(b.allPolygons());
      a.invert();
      return new CSG(a.allPolygons());
    }
  }

  App.CSG = {
    fromObject(obj) {
      const THREE = App.THREE;
      obj.updateMatrixWorld(true);
      const polygons = [];
      const normalMat = new THREE.Matrix3();
      const vTmp = new THREE.Vector3();
      const nTmp = new THREE.Vector3();

      obj.traverse(child => {
        if (!child.isMesh || !child.geometry) return;
        const geo = child.geometry.index ? child.geometry.toNonIndexed() : child.geometry;
        const pos = geo.getAttribute('position');
        if (!pos) return;
        const norm = geo.getAttribute('normal');
        const uv = geo.getAttribute('uv');
        normalMat.getNormalMatrix(child.matrixWorld);

        const flipped = child.matrixWorld.determinant() < 0;
        for (let i = 0; i < pos.count; i += 3) {
          const verts = [];
          for (let k = 0; k < 3; k++) {
            const idx = i + k;
            vTmp.fromBufferAttribute(pos, idx).applyMatrix4(child.matrixWorld);
            if (norm) {
              nTmp.fromBufferAttribute(norm, idx).applyMatrix3(normalMat).normalize();
            } else {
              nTmp.set(0, 1, 0);
            }
            const u = uv ? uv.getX(idx) : 0;
            const v = uv ? uv.getY(idx) : 0;
            verts.push(new Vertex(new Vec3(vTmp.x, vTmp.y, vTmp.z), new Vec3(nTmp.x, nTmp.y, nTmp.z), [u, v]));
          }
          if (flipped) verts.reverse();
          // Skip degenerate triangles
          const e1 = verts[1].pos.minus(verts[0].pos);
          const e2 = verts[2].pos.minus(verts[0].pos);
          if (e1.cross(e2).length() > 1e-8) {
            polygons.push(new Polygon(verts));
          }
        }
      });

      return new CSG(polygons);
    },

    toCenteredGeometry(csg) {
      const THREE = App.THREE;
      const positions = [];
      const normals = [];
      const uvs = [];
      let minX = Infinity, minY = Infinity, minZ = Infinity;
      let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

      for (const p of csg.polygons) {
        const vs = p.vertices;
        for (let i = 2; i < vs.length; i++) {
          const tri = [vs[0], vs[i - 1], vs[i]];
          for (const vert of tri) {
            minX = Math.min(minX, vert.pos.x); minY = Math.min(minY, vert.pos.y); minZ = Math.min(minZ, vert.pos.z);
            maxX = Math.max(maxX, vert.pos.x); maxY = Math.max(maxY, vert.pos.y); maxZ = Math.max(maxZ, vert.pos.z);
            positions.push(vert.pos.x, vert.pos.y, vert.pos.z);
            normals.push(vert.normal.x, vert.normal.y, vert.normal.z);
            uvs.push(vert.uv[0], vert.uv[1]);
          }
        }
      }

      if (positions.length === 0) return null;
      const cx = (minX + maxX) / 2;
      const cy = (minY + maxY) / 2;
      const cz = (minZ + maxZ) / 2;
      for (let i = 0; i < positions.length; i += 3) {
        positions[i] -= cx;
        positions[i + 1] -= cy;
        positions[i + 2] -= cz;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.computeVertexNormals();
      return { geometry: geo, center: { x: cx, y: cy, z: cz } };
    }
  };
})();
