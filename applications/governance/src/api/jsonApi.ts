import request from '../utils/request'
import { setQuery } from "./lib/setQuery"

export function findAll(module:string,data:any) {
  let url = setQuery(module,data)
  return request({
    url: url,
    method: 'get',
    headers: {
      'Content-Type':'application/vnd.api+json'
    }
  })
}

export function findItem(module:string,id:number,data:any) {
  let urlstr = `/${module}/${id}`
  let url = setQuery(urlstr, data)
  return request({
    url: url,
    method: 'get',
    headers: {
      'Content-Type':'application/vnd.api+json'
    }
  })
}

export function addItem(module:string,params:any) {
  return request({
    url: module,
    method: 'post',
    headers: {
      'Content-Type':'application/vnd.api+json'
    },
    data:params
  })
}

export function funcGovernanceTask(data) {
  return request({
    url: 'http://dms.10.86.14.200.nip.io/api/func-governance-task',
    method: 'post',
    headers: {
      'Content-Type':'application/vnd.api+json'
    },
    data
  })
}