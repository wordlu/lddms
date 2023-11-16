import request from '../utils/request'
import { setQuery } from "./lib/setQuery"

export function funcGovernanceTask(data:any) {
  return request({
    url: 'http://dms.10.86.14.200.nip.io/api/func-governance-task',
    method: 'post',
    headers: {
      'Content-Type':'application/vnd.api+json'
    },
    data
  })
}

export function funcGovernanceLog(query:any) {
  return request({
    url: 'http://dms.10.86.14.200.nip.io/api/func-governance-log',
    method: 'get',
    params: query
  })
}

export function getMdData(query) {
  return request({
    url: `http://dms.10.86.14.200.nip.io/${query.path}`,
    method: 'get',
    params: {}
  })
}