import axios from 'axios'
import jsCookie from "js-cookie"

declare global {
  interface Window { server: any; }
}

const request = axios.create({
  headers: {
    'Content-Type':'application/vnd.api+json'
  },
	baseURL:`http://dms${window.server.domain}/api/storage/models`,
	timeout: 3600000,
})

request.interceptors.request.use( config => {
  let token = `Bearer ${jsCookie.get('Token')}`;
  //set token and language
  if(token){
    // token
    config.headers.Authorization = token
  }
  return config
},
error => {
  // do something with request error
  console.log(error) // for debug
  return Promise.reject(error)
})

export default request;