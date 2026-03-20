let pedidos=[];let productos=[];
function showTab(tab){
  document.querySelectorAll(".admin-section").forEach(s=>s.classList.add("hidden"));
  document.getElementById("tab-"+tab).classList.remove("hidden");
  document.querySelectorAll(".tab").forEach(t=>t.classList.remove("active"));
  event.target.classList.add("active");
  if(tab==="pedidos")cargarPedidos();else cargarProductos();
}
async function cargarPedidos(){
  const r=await fetch("/api/pedidos");pedidos=await r.json();renderStats();renderPedidos(pedidos);
}
function filtrarPedidos(){
  const estado=document.getElementById("filtroEstado").value;
  renderPedidos(estado?pedidos.filter(p=>p.estado===estado):pedidos);
}
function renderStats(){
  const ent=pedidos.filter(p=>p.estado==="entregado");
  const ing=ent.reduce((s,p)=>s+p.total,0);
  document.getElementById("totalPedidos").textContent=pedidos.length;
  document.getElementById("statsRow").innerHTML=
    "<div class=stat-card><div class=stat-label>Total</div><div class=stat-value>"+pedidos.length+"</div></div>"+
    "<div class=stat-card><div class=stat-label>Pendientes</div><div class=stat-value style=color:var(--yellow)>"+pedidos.filter(p=>p.estado==="pendiente").length+"</div></div>"+
    "<div class=stat-card><div class=stat-label>Entregados</div><div class=stat-value style=color:var(--green)>"+ent.length+"</div></div>"+
    "<div class=stat-card><div class=stat-label>Ingresos</div><div class=stat-value style=color:var(--accent)>$"+ing.toFixed(2)+"</div></div>";
}
async function cambiarEstado(id,estado){
  await fetch("/api/pedidos/"+id+"/estado",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({estado})});
  await cargarPedidos();
}
function renderPedidos(lista){
  const grid=document.getElementById("pedidosGrid");
  if(!lista.length){grid.innerHTML="<div class=loading>No hay pedidos</div>";return;}
  const flujo={
    pendiente:[{label:"Preparar",estado:"preparando",color:"#3b82f6"}],
    preparando:[{label:"Enviar",estado:"enviado",color:"#a855f7"}],
    enviado:[{label:"Entregado",estado:"entregado",color:"#22c55e"}],
    entregado:[],cancelado:[]
  };
  grid.innerHTML=lista.map((p,i)=>{
    const fecha=new Date(p.fecha).toLocaleString();
    const items=p.items.map(it=>(it.emoji||"")+" "+it.nombre+" x"+it.cantidad).join(", ");
    let btns="";
    const acc=flujo[p.estado]||[];
    acc.forEach(a=>{btns+="<button class=btn-estado style='background:"+a.color+"20;color:"+a.color+"' onclick='cambiarEstado(\""+p.id+"\",\""+a.estado+"\")'>"+a.label+"</button>";});
    if(p.estado!=="entregado"&&p.estado!=="cancelado")
      btns+="<button class=btn-estado style='background:rgba(239,68,68,.1);color:#ef4444' onclick='cambiarEstado(\""+p.id+"\",\"cancelado\")'>Cancelar</button>";
    return "<div class=pedido-card style=animation-delay:"+i*.04+"s>"+
      "<div class=pedido-card-header><div><div class=pedido-id-text>"+p.id+"</div><div class=pedido-cliente>"+p.cliente+"</div></div>"+
      "<span class='status-badge status-"+p.estado+"'>"+p.estado+"</span></div>"+
      "<div class=pedido-items>"+items+"<div style='color:var(--text-muted);font-size:.78rem;margin-top:4px'>"+p.direccion+" - "+p.metodoPago+"</div></div>"+
      "<div class=pedido-meta><span class=pedido-total>$"+p.total.toFixed(2)+"</span><span class=pedido-fecha>"+fecha+"</span></div>"+
      "<div class=pedido-actions>"+btns+"</div></div>";
  }).join("");
}
async function cargarProductos(){
  const r=await fetch("/api/productos");productos=await r.json();renderProductos();
}
function renderProductos(){
  document.getElementById("totalProductos").textContent=productos.length;
  document.getElementById("productosBody").innerHTML=productos.map(p=>{
    const img=p.imagen
      ? "<img src='"+p.imagen+"' style='width:44px;height:44px;object-fit:cover;border-radius:6px;'/>"
      : "<span style='font-size:1.4rem'>"+(p.emoji||"🕯️")+"</span>";
    return "<tr><td><div class=prod-name-cell>"+img+
      "<div><div class=prod-name-sm>"+p.nombre+"</div><div class=prod-desc-sm>"+p.descripcion+"</div></div></div></td>"+
      "<td>"+p.categoria+"</td><td class=precio-cell>$"+Number(p.precio).toFixed(2)+"</td>"+
      "<td><button class='toggle-btn "+(p.disponible?"on":"")+"' onclick='toggleDisponible(\""+p.id+"\","+p.disponible+")'>"+(p.disponible?"Activo":"Inactivo")+"</button></td>"+
      "<td><div class=action-btns><button class=btn-edit onclick='editarProducto(\""+p.id+"\")'>Editar</button>"+
      "<button class=btn-del onclick='eliminarProducto(\""+p.id+"\")'>Eliminar</button></div></td></tr>";
  }).join("");
}
async function toggleDisponible(id,actual){
  await fetch("/api/productos/"+id,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({disponible:!actual})});
  cargarProductos();
}
function abrirModalProducto(prod){
  document.getElementById("modalTitle").textContent=prod?"Editar":"Nuevo Producto";
  document.getElementById("productoId").value=prod?prod.id:"";
  document.getElementById("pNombre").value=prod?prod.nombre:"";
  document.getElementById("pEmoji").value=prod?prod.emoji:"";
  document.getElementById("pPrecio").value=prod?prod.precio:"";
  document.getElementById("pCategoria").value=prod?prod.categoria:"";
  document.getElementById("pDescripcion").value=prod?prod.descripcion:"";
  const iu=document.getElementById("pImagenUrl");
  const ip=document.getElementById("pImagenPublicId");
  const il=document.getElementById("pImagenLink");
  if(iu)iu.value=prod&&prod.imagen?prod.imagen:"";
  if(ip)ip.value=prod&&prod.imagenId?prod.imagenId:"";
  if(il)il.value="";
  const prev=document.getElementById("imgPreview");
  const plac=document.getElementById("imgPlaceholder");
  if(prod&&prod.imagen){
    const pi=document.getElementById("imgPreviewImg");
    if(pi)pi.src=prod.imagen;
    if(prev)prev.style.display="block";
    if(plac)plac.style.display="none";
  } else {
    if(prev)prev.style.display="none";
    if(plac)plac.style.display="block";
  }
  document.getElementById("modalProducto").style.display="flex";
}
function editarProducto(id){const p=productos.find(x=>x.id===id);if(p)abrirModalProducto(p);}
function cerrarModalProducto(){document.getElementById("modalProducto").style.display="none";}
async function guardarProducto(){
  const id=document.getElementById("productoId").value;
  let imagenUrl=document.getElementById("pImagenUrl")?document.getElementById("pImagenUrl").value:"";
  let imagenId=document.getElementById("pImagenPublicId")?document.getElementById("pImagenPublicId").value:"";
  const fileInput=document.getElementById("pImagen");
  if(fileInput&&fileInput.files&&fileInput.files[0]){
    const up=await subirImagenCloudinary();
    if(up&&up.url){imagenUrl=up.url;imagenId=up.public_id;}
  }
  const datos={
    nombre:document.getElementById("pNombre").value.trim(),
    emoji:document.getElementById("pEmoji").value.trim()||"🕯️",
    precio:parseFloat(document.getElementById("pPrecio").value),
    categoria:document.getElementById("pCategoria").value.trim(),
    descripcion:document.getElementById("pDescripcion").value.trim(),
    imagen:imagenUrl||"",
    imagenId:imagenId||""
  };
  if(!datos.nombre||!datos.precio||!datos.categoria){alert("Completa los campos obligatorios");return;}
  if(id){
    await fetch("/api/productos/"+id,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(datos)});
  } else {
    await fetch("/api/productos",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(datos)});
  }
  cerrarModalProducto();cargarProductos();
}
async function eliminarProducto(id){
  if(!confirm("Eliminar este producto?"))return;
  await fetch("/api/productos/"+id,{method:"DELETE"});
  cargarProductos();
}
function previewImagen(input){
  if(!input.files||!input.files[0])return;
  const reader=new FileReader();
  reader.onload=e=>{
    document.getElementById("imgPreviewImg").src=e.target.result;
    document.getElementById("imgPreview").style.display="block";
    document.getElementById("imgPlaceholder").style.display="none";
  };
  reader.readAsDataURL(input.files[0]);
}
function quitarImagen(){
  const pi=document.getElementById("pImagen");if(pi)pi.value="";
  const pu=document.getElementById("pImagenUrl");if(pu)pu.value="";
  const pp=document.getElementById("pImagenPublicId");if(pp)pp.value="";
  const pl=document.getElementById("pImagenLink");if(pl)pl.value="";
  const prev=document.getElementById("imgPreview");if(prev)prev.style.display="none";
  const plac=document.getElementById("imgPlaceholder");if(plac)plac.style.display="block";
}
function usarLinkImagen(url){
  if(!url)return;
  const pu=document.getElementById("pImagenUrl");if(pu)pu.value=url;
  const pi=document.getElementById("imgPreviewImg");if(pi)pi.src=url;
  const prev=document.getElementById("imgPreview");if(prev)prev.style.display="block";
  const plac=document.getElementById("imgPlaceholder");if(plac)plac.style.display="none";
}
async function subirImagenCloudinary(){
  const input=document.getElementById("pImagen");
  if(!input||!input.files||!input.files[0])return null;
  const formData=new FormData();
  formData.append("imagen",input.files[0]);
  const res=await fetch("/api/imagenes/subir",{method:"POST",body:formData});
  return await res.json();
}
cargarPedidos();
