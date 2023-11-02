import request from '../utils/request'
import { setQuery } from "./lib/setQuery"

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

export function funcGovernanceLog(query) {
  return request({
    url: 'http://dms.10.86.14.200.nip.io/api/func-governance-log',
    method: 'get',
    params: query
  })
}