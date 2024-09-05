/** 生成下载文件 */
export function downloadFile(content: any, fileName: string, contentType: any) {
  const a = document.createElement('a')
  const file = new Blob([content], { type: contentType })
  a.href = URL.createObjectURL(file)
  a.download = fileName
  a.click()
}

// /**
//  * 生成 zip 下载文件.
//  * @param {Array} files 待下载的文件, 每个元素为包含 name 和 content 的对象.
//  * @param {string} zipName 压缩文件的文件名.
//  * @param {string} contentType 每个压缩文件的类型.
//  */
// export function downloadZip(files, zipName, contentType) {
//   const zip = new JSZip();
//   files.forEach((item) => {
//     const file = new Blob([item.content], { type: contentType });
//     zip.file(item.name, file, { binary: true });
//   });
//   zip.generateAsync({ type: "blob" }).then(function (content) {
//     downloadFile(content, zipName, "application/zip");
//   });
// }
