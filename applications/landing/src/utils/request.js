  import axios from 'axios'
  import { ElMessage } from 'element-plus'
  import store from '@/store'
  import Cookies from 'js-cookie'
  let resetTokenExpire = 0
  // create an axios instance
  const service = axios.create({
    // baseurl: process.env.VUE_APP_BASE_API, // url = base url + request url
    withCredentials: true, // send cookies when cross-domain requests
    timeout: 5000000, // request timeout
    headers: {
      'Content-Type':'application/vnd.api+json'
    },
    baseURL:'http://dms.10.86.14.200.nip.io/api/shell/models',
  })
  service.interceptors.request.use( config => {
    let token =  Cookies.get('Token');
    // config.baseURL = '/site1' //process.env.VUE_APP_BASE_API
    if(token){
      config.headers.Authorization = token
    }
    return config
  },
  error => {
    // do something with request error
    console.log(error) // for debug
    return Promise.reject(error)
  })
  // response interceptor
  service.interceptors.response.use(
    response => {
    const res = response.data
    if(res.hasOwnProperty('status_code') == true){
      if (res.status_code !== 200 && res.status_code !== 201) {
        if(res.code === 'Ok' || res.status == 1){
          return res
        }
        if(res.status_code === 401){
          if(res.error_message == 'Token expired'){
            Cookies.set('Token', Cookies.get('refresh_token'))
          }else if(res.error_message == '未检索到数据'){
            
          }
        }
        return Promise.reject(new Error(res.error_message || 'Error'))
      }else {
        return res
      }
    }else{
      return res
    }
    // if the custom code is not 1000, it is judged as an error.
  },
  error => {
    const res = (error.response || {}).data || {};
    const message = res.code ? res.message : error.message;
    console.log(res.code,'res.code')
    if(error == `Error: Request failed with status code 401`){
      if(Cookies.get('refresh_token')){
        store.dispatch('user/resetToken',Cookies.get('refresh_token')).then(() => {
          location.reload()
        })
      }else{
        ElMessage.alert('登录过期请重新登录', '登录过期', {
          confirmButtonText: '确定',
          callback: action => {
            store.dispatch('user/logout').then(() => {
              location.reload()
              resetTokenExpire = 0
            })
          }
        });
      }
    }
    return Promise.reject(res,message)
  }
)

const handleResponseError = ((res, message) => {
 console.log(message)

  // return Promise.reject(res);

});

export default service
