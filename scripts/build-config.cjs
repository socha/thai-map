'use strict';
const fs=require('node:fs');
const enabled=process.env.GOOGLE_MAPS_ENABLED==='true';
const key=process.env.GOOGLE_MAPS_API_KEY||'';
if(enabled&&!/^AIza[A-Za-z0-9_-]{30,}$/.test(key))throw Error('Google Maps is enabled but GOOGLE_MAPS_API_KEY is missing or invalid.');
fs.writeFileSync('maps-config.json',JSON.stringify({provider:enabled?'google':'photon',googleApiKey:enabled?key:''},null,2)+'\n');
console.log(enabled?'Google Maps configuration generated.':'Existing map service retained; Google Maps is not enabled.');
