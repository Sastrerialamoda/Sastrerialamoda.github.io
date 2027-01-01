function leerEnt(){try{return JSON.parse(localStorage.getItem("entregados")||"{}")}catch(e){return{}}}
function guardarEnt(o){localStorage.setItem("entregados",JSON.stringify(o))}
function datosTarjeta(t){
 var m=t.match(/Entrega:\s*([0-9]{4}-[0-9]{2}-[0-9]{2})/);
 var lineas=t.split("\n");
 var nombre=lineas[0]||"";
 var prenda=lineas[1]||"";
 return {fecha:m?m[1]:"",nombre:nombre,prenda:prenda};
}
function diasPara(fecha){
 var p=fecha.split("-");
 var f=new Date(p[0],p[1]-1,p[2]);
 var h=new Date();h.setHours(0,0,0,0);
 return Math.round((f-h)/86400000);
}
function aplicar(){
 var ent=leerEnt();
 var botones=document.querySelectorAll("button");
 var pendientes=[];
 for(var i=0;i<botones.length;i++){
  var b=botones[i];
  if(b.textContent.trim()!="Borrar")continue;
  var tarjeta=b.parentElement;
  if(!tarjeta)continue;
  var d=datosTarjeta(tarjeta.innerText||"");
  if(!d.fecha)continue;
  var clave=d.nombre+"|"+d.fecha;
  var ya=ent[clave]?true:false;
  tarjeta.style.opacity=ya?"0.55":"1";
  if(!ya){
   var dias=diasPara(d.fecha);
   if(dias<=3)pendientes.push({nombre:d.nombre,prenda:d.prenda,fecha:d.fecha,dias:dias});
  }
  if(tarjeta.querySelector(".btnEnt"))continue;
  var nb=document.createElement("button");
  nb.className="btnEnt";
  nb.textContent=ya?"ENTREGADO - desmarcar":"Marcar ENTREGADO";
  nb.style.cssText="background:"+(ya?"#16a34a":"#f59e0b")+";color:#fff;border:0;border-radius:8px;padding:10px;margin:6px 4px;font-weight:bold";
  (function(clave2,ya2){
   nb.onclick=function(){
    var o=leerEnt();
    if(ya2){delete o[clave2]}else{o[clave2]=1}
    guardarEnt(o);
    var viejos=document.querySelectorAll(".btnEnt");
    for(var j=0;j<viejos.length;j++)viejos[j].remove();
    aplicar();
   };
  })(clave,ya);
  tarjeta.insertBefore(nb,b);
 }
 pendientes.sort(function(a,b){return a.dias-b.dias});
 var firma=JSON.stringify(pendientes);
 var panel=document.getElementById("panelRec");
 if(panel&&panel.getAttribute("data-f")==firma)return;
 if(panel)panel.remove();
 if(!pendientes.length)return;
 panel=document.createElement("div");
 panel.id="panelRec";
 panel.setAttribute("data-f",firma);
 panel.style.cssText="background:#7f1d1d;color:#fff;padding:14px;margin:10px;border-radius:12px;font-family:Arial";
 var html="<b>Recordatorio: "+pendientes.length+" por entregar</b>";
 for(var k=0;k<pendientes.length;k++){
  var p=pendientes[k];
  var cuando=p.dias<0?"VENCIDO hace "+(-p.dias)+" dia(s)":p.dias==0?"HOY":p.dias==1?"MANANA":"en "+p.dias+" dias";
  html+="<div style='margin-top:8px'><b>"+p.nombre+"</b> - "+p.prenda+"<br>Entrega: "+p.fecha+" ("+cuando+")</div>";
 }
 panel.innerHTML=html;
 document.body.insertBefore(panel,document.body.firstChild);
}
setTimeout(aplicar,600);
setInterval(aplicar,2500);
