/**
 * 将数组中的对象按照指定属性排序, 然后按照步长将数组划分为多个子数组.
 * 如果子数组中没有任何元素, 则删除对应的子数组.
 *
 * @note 该方法会对输入数组按照指定输入排序.
 *
 * @param {Array} inArr 输入数组.
 * @param {string} prop 排序属性.
 * @param {Number} step 步长.
 * @return {Array} 二维数组. 按照指定步长切分后的数组.
 */

export function _isNaN(val: any) {
  return Object.is(val, NaN)
}
export function sortObjRanges(inArr: any[], prop: string, step: number): Array<any> {
  inArr.sort((a, b) => a[prop] - b[prop])
  const ranges = []
  let curRange: any[] = []
  let threshold = inArr[0][prop] + step
  inArr.forEach((item) => {
    if (!_isNaN(item[prop])) {
      if (item[prop] <= threshold) {
        curRange.push(item)
      } else {
        ranges.push(curRange)
        curRange = []
        while (item[prop] > threshold) {
          threshold += 0.1
        }
        curRange.push(item)
      }
    }
  })
  if (curRange.length !== 0) {
    ranges.push(curRange)
  }
  return ranges
}

/**
 * 对一个数组使用洗牌算法. 参考 https://stackoverflow.com/questions/2450954/how-to-randomize-shuffle-a-javascript-array
 * @param {Array} array 被洗牌的数组.
 * @returns {Array} 洗牌后的数组.
 */
export function shuffle(array: Array<any>): Array<any> {
  let currentIndex = array.length
  let randomIndex

  // While there remain elements to shuffle...
  while (currentIndex !== 0) {
    // Pick a remaining element...
    randomIndex = Math.floor(Math.random() * currentIndex)
    currentIndex--

    // And swap it with the current element.
    ;[array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]]
  }

  return array
}
