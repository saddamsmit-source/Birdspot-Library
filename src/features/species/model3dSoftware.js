// Draw the same textured meshes into Canvas 2D for browsers without WebGL.
export class SoftwareRenderer {
  constructor({canvas}) {
    this.canvas = canvas;
    this.context = canvas.getContext('2d',{alpha:false});
    if (!this.context) throw new Error('Canvas 2D is unavailable');
    this.pixelRatio = .66;
    this.textures = new WeakMap();
    this.meshes = new WeakMap();
  }

  setPixelRatio(value) { this.pixelRatio = Math.min(value,.66); }
  getPixelRatio() { return this.pixelRatio; }
  setSize(width,height) {
    this.canvas.width = Math.round(width*this.pixelRatio);
    this.canvas.height = Math.round(height*this.pixelRatio);
  }
  setScissorTest() {}
  setScissor() {}
  setViewport(x,y,w,h) {
    const s = this.pixelRatio;
    this.viewport = [Math.round(x*s),this.canvas.height-Math.round((y+h)*s),
                     Math.max(1,Math.round(w*s)),Math.max(1,Math.round(h*s))];
  }

  texture(image) {
    if (!image?.width) return null;
    if (this.textures.has(image)) return this.textures.get(image);
    const copy = document.createElement('canvas');
    const scale = Math.min(1,1024/Math.max(image.width,image.height));
    copy.width = Math.max(1,Math.round(image.width*scale));
    copy.height = Math.max(1,Math.round(image.height*scale));
    const ctx = copy.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(image,0,0,copy.width,copy.height);
    const texture = ctx.getImageData(0,0,copy.width,copy.height);
    this.textures.set(image,texture);
    return texture;
  }

  vertices(mesh) {
    if (this.meshes.has(mesh)) return this.meshes.get(mesh);
    const geometry = mesh.geometry;
    const pos = geometry.getAttribute('position');
    const normal = geometry.getAttribute('normal');
    const uv = geometry.getAttribute('uv');
    const tint = geometry.getAttribute('color');
    const texture = this.texture(mesh.material.map?.image);
    const attributes = new Float32Array(pos.count*9);
    const projected = new Float32Array(pos.count*4);
    for(let i=0, j=0; i<pos.count; i++,j+=9) {
      attributes[j]=pos.getX(i);
      attributes[j+1]=pos.getY(i);
      attributes[j+2]=pos.getZ(i);
      attributes[j+3]=uv?.getX(i)??0;
      attributes[j+4]=uv?.getY(i)??0;
      attributes[j+5]=normal ? .78+.25*Math.max(0,.35*normal.getX(i)+.80*normal.getY(i)+.40*normal.getZ(i)) : .96;
      attributes[j+6]=tint ? Math.pow(Math.max(0,tint.getX(i)),1/2.2)*255 : 220;
      attributes[j+7]=tint ? Math.pow(Math.max(0,tint.getY(i)),1/2.2)*255 : 217;
      attributes[j+8]=tint ? Math.pow(Math.max(0,tint.getZ(i)),1/2.2)*255 : 201;
    }
    const result={attributes,projected,texture,indices:geometry.index?.array};
    this.meshes.set(mesh,result);
    return result;
  }

  render(scene,camera) {
    const [left,top,width,height] = this.viewport;
    if (!this.frame || this.frame.width!==width || this.frame.height!==height) {
      this.frame = this.context.createImageData(width,height);
      this.depth = new Float32Array(width*height);
      this.background = new Uint32Array(width*height).fill(0xff3e3829);
    }
    const out=this.frame.data;
    const depth=this.depth;
    new Uint32Array(out.buffer).set(this.background);
    depth.fill(Infinity);
    scene.updateMatrixWorld(true);
    camera.updateMatrixWorld();
    const viewProjection=camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse);
    scene.traverseVisible(mesh => {
      if (!mesh.isMesh || !mesh.geometry) return;
      const modelView=viewProjection.clone().multiply(mesh.matrixWorld).elements;
      this.drawMesh(this.vertices(mesh),modelView,width,height,out,depth);
    });
    this.context.putImageData(this.frame,left,top);
  }

  drawMesh(mesh,m,width,height,out,depth) {
    const {attributes:a,projected:p,texture,indices}=mesh;
    const tx=texture?.data, tw=texture?.width, th=texture?.height;
    for(let i=0,j=0;i<a.length;i+=9,j+=4) {
      const x=a[i],y=a[i+1],z=a[i+2];
      const w=m[3]*x+m[7]*y+m[11]*z+m[15];
      const inverse=1/w;
      p[j]=(1+(m[0]*x+m[4]*y+m[8]*z+m[12])*inverse)*width/2;
      p[j+1]=(1-(m[1]*x+m[5]*y+m[9]*z+m[13])*inverse)*height/2;
      p[j+2]=(m[2]*x+m[6]*y+m[10]*z+m[14])*inverse;
      p[j+3]=inverse;
    }
    const count=indices?.length??a.length/9;
    for(let i=0;i<count;i+=3) {
      const v0=indices?.[i]??i,v1=indices?.[i+1]??(i+1),v2=indices?.[i+2]??(i+2);
      const k0=v0*4,k1=v1*4,k2=v2*4;
      const w0=p[k0+3],w1=p[k1+3],w2=p[k2+3];
      if (w0<=0 || w1<=0 || w2<=0 || p[k0+2]<-1 || p[k1+2]<-1 || p[k2+2]<-1) continue;
      const x0=p[k0],y0=p[k0+1],x1=p[k1],y1=p[k1+1],x2=p[k2],y2=p[k2+1];
      const dx1=x1-x0,dy1=y1-y0,dx2=x2-x0,dy2=y2-y0;
      const area=dx1*dy2-dx2*dy1;
      if(Math.abs(area)<.00001) continue;
      const minX=Math.max(0,Math.floor(Math.min(x0,x1,x2))),maxX=Math.min(width-1,Math.ceil(Math.max(x0,x1,x2)));
      const minY=Math.max(0,Math.floor(Math.min(y0,y1,y2))),maxY=Math.min(height-1,Math.ceil(Math.max(y0,y1,y2)));
      const t0=v0*9,t1=v1*9,t2=v2*9;
      for(let y=minY;y<=maxY;y++) {
        const yy=y+.5-y0;
        for(let x=minX;x<=maxX;x++) {
          const xx=x+.5-x0;
          const b1=(xx*dy2-yy*dx2)/area,b2=(yy*dx1-xx*dy1)/area,b0=1-b1-b2;
          if(b0<0 || b1<0 || b2<0) continue;
          const z=b0*p[k0+2]+b1*p[k1+2]+b2*p[k2+2], at=y*width+x;
          if(z>=depth[at]) continue;
          const scale=1/(b0*w0+b1*w1+b2*w2);
          const f0=b0*w0*scale,f1=b1*w1*scale,f2=b2*w2*scale;
          depth[at]=z;
          const shade=f0*a[t0+5]+f1*a[t1+5]+f2*a[t2+5];
          const target=at*4;
          if(tx) {
            const u=f0*a[t0+3]+f1*a[t1+3]+f2*a[t2+3];
            const v=f0*a[t0+4]+f1*a[t1+4]+f2*a[t2+4];
            const sx=Math.max(0,Math.min(tw-1,Math.round(u*(tw-1))));
            const sy=Math.max(0,Math.min(th-1,Math.round(v*(th-1))));
            const source=4*(tw*sy+sx);
            for(let c=0;c<3;c++) out[target+c]=tx[source+c]*shade;
          } else {
            for(let c=0;c<3;c++) out[target+c]=(f0*a[t0+6+c]+f1*a[t1+6+c]+f2*a[t2+6+c])*shade;
          }
        }
      }
    }
  }

  dispose() {
    this.frame = this.depth = this.background = null;
  }
}
