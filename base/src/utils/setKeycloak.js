let keycloakInfo = {
  ip:"",
  login:"",
  logout:"",
  // client:location.host.split('.')[0],

  // client_name:'cexun',
  // client_id: '6aacd8288b2a4761bfff76107d418f6f',

  // client_name:'bosch-label',
  // client_id: '6aacd8288b2a4761bfff76107d418f6fboschlabel',

  // client_name:'label_base',
  // client_id: '6aacd8288b2a4761bfff76107d418f6f',

  client_name:'ld_dms',
  client_id: 'b75a838696eff2702ddec0a4a29d2lddms',

  login_redirect_uri:`${window.location.origin}/SystemSelection`,
  logout_redirect_uri:`${location.protocol}//${location.host.split('.')[0]}.${location.host.substring(location.host.indexOf('.')+1)}`
};

setKeycloak();

function setKeycloak(){
  // set IP
  let First_point = location.host.substring(location.host.indexOf('.')+1);
  // keycloakInfo.ip = `${location.protocol}//keycloak${First_point.substring(First_point.indexOf('.'))}`;
  keycloakInfo.ip = "http://keycloak.10.86.14.200.nip.io"

  // set login uri
  keycloakInfo.login = `${keycloakInfo.ip}/auth/realms/ld-user/protocol/openid-connect/auth?response_type=code&scope=openid+email+roles&client_id=${keycloakInfo.client_name}&redirect_uri=${keycloakInfo.login_redirect_uri}`;

  // set logout uri
  keycloakInfo.logout = `${keycloakInfo.ip}/auth/realms/ld-user/protocol/openid-connect/logout?redirect_uri=${keycloakInfo.logout_redirect_uri}`;
}


//标注房山部署需要
// let keycloakInfo = {
//   ip:"http://keycloak.liangdao.com.192.168.2.30.nip.io",
//   login:`http://keycloak.liangdao.com.192.168.2.30.nip.io/auth/realms/ld-user/protocol/openid-connect/auth?response_type=code&scope=openid+email+roles&client_id=dms-label&redirect_uri=${window.location.origin}/SystemSelection`,
//   logout:`http://keycloak.liangdao.com.192.168.2.30.nip.io/auth/realms/ld-user/protocol/openid-connect/logout?redirect_uri=${window.location.origin}`,
//   client:'dms-label',
//   login_redirect_uri:`${window.location.origin}/SystemSelection`,
//   logout_redirect_uri:window.location.origin
// };

export default keycloakInfo;
