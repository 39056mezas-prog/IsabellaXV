/* =====================================================================
   LOS DATOS DE LA INVITACION.  Aqui se cambia TODO lo que es informacion.
   Cambia solo lo que esta entre comillas y vuelve a subir este archivo.
   ===================================================================== */
window.DATOS={
  nombre:"Isabella",
  fecha:"2027-03-20T17:00:00-07:00",      // inicio de la misa, hora de La Paz
  fin:"2027-03-21T02:00:00-07:00",        // cierre del evento
  confirmarAntes:"2027-03-01",            // fecha limite (AAAA-MM-DD); "" para no mostrarla
  ciudad:"La Paz, B.C.S.",

  misa:{tipo:"Misa",hora:"5:00 pm",lugar:"Parroquia Espíritu Santo",
    dir:"Calle Aquiles Serdán #4545, La Paz, B.C.S., México",
    lugarId:"ChIJVVD1mMssroYRrrpi3tSt3AA"},     // punto exacto en Google Maps ("" = buscar por direccion)
  recepcion:{tipo:"Recepción",hora:"8:00 pm",lugar:"Maioris Beach Club",
    dir:"Carretera Transpeninsular Km. 8.6, Chametla, La Paz, B.C.S.",
    lugarId:"ChIJCdE8hAgtroYR2YB3mYeNwGA"},

  padres:["Abraham Aguilar","Sugey Pérez"],
  padrinos:["Germán Garza","María de los Ángeles Rendón"],
  chambelan:["Iván Aguilar"],

  portada:9,                               // numero de foto (carpeta fotos/) para la portada
  album:[3,4,1,11,6,10],                   // fotos del album, en orden. Hay de la 0 a la 11

  whatsapp:"526381108993",                 // a donde llegan las confirmaciones
  hoja:"https://script.google.com/macros/s/AKfycbyf5iVB7nyfnBwf4CmRzt3mH0f6fxaiLJx0MamzgDhK1vsEz-QxZ1QQtk7Lc3WmdGrnfA/exec",  // tu Google Sheet
  maxPersonas:5,                           // tope para quien entra sin enlace personal
  musica:"musica.mp3"
};
