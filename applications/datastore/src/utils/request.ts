import axios from 'axios'
import jsCookie from "js-cookie"

const request = axios.create({
  headers: {
    'Content-Type':'application/vnd.api+json'
  },
	baseURL:'http://ca.dms.ld.10.86.14.200.sslip.io/api/storage/models',
	timeout: 3600000,
})

request.interceptors.request.use( config => {
  let token = `Bearer ${jsCookie.get('access_token')}`;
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