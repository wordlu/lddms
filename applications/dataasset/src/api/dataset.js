import request from '@/utils/request'

export function func_file_tree(data) {
  let url = '/api/func_file_tree'
  let matrix = Object.entries(data)
  matrix.forEach((item,index)=>{
    if(index == 0){
      url+=`?${item[0]}=${item[1]}`
    }else{
      url+=`&${item[0]}=${item[1]}`
    }
  })
  return request({
    url: url,
    method: 'get'
  })
}

// chart相关
export function func_charts_adapter(data){
  return request({
    url: 'http://dms.10.86.14.200.nip.io/api/func-charts-adapter/',
    // url: 'http://10.86.24.100:8000/',
    method: 'post',
    data
  })
}