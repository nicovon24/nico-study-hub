/* Notifications are presentation only; decisions never execute inside the popup. */
let confirmationOpen=false;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function labToast(text,icon='success'){
 if(confirmationOpen||!window.Swal)return;
 void window.Swal.fire({heightAuto:false,text,icon,toast:true,position:'top-end',timer:2800,timerProgressBar:true,showConfirmButton:false,showCloseButton:true,customClass:{popup:'study-popup'},showClass:{popup:''},hideClass:{popup:''}});
}
// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function labConfirm(title,text,confirmButtonText='Confirmar'){
 if(confirmationOpen||!window.Swal)return false;
 confirmationOpen=true;
 try{
  const result=await window.Swal.fire({heightAuto:false,title,text,icon:'warning',showCancelButton:true,confirmButtonText,cancelButtonText:'Cancelar',focusCancel:true,allowOutsideClick:false,customClass:{popup:'study-popup',confirmButton:'study-popup-confirm',cancelButton:'study-popup-cancel'},showClass:{popup:''},hideClass:{popup:''}});
  return result.isConfirmed;
 }finally{confirmationOpen=false;}
}
