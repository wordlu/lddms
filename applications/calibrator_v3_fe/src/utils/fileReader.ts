import type { UploadFile, UploadRawFile } from 'element-plus'

export const readFile: (file: UploadRawFile, type: string) => Promise<any> = (
  file: UploadRawFile,
  type: string
) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    if (type === 'text') {
      reader.readAsText(file)
    } else if (type === 'binary') {
      reader.readAsBinaryString(file)
    } else {
      reader.readAsArrayBuffer(file)
    }
    reader.onload = (e: ProgressEvent<FileReader>) => {
      resolve(e)
    }
    reader.onerror = (e) => {
      reject(e)
    }
  })
}
