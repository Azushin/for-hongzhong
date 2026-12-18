// 仅在本页直接跳转时传递一次，查询码不写入网址、浏览器历史状态或本地存储。
let nextCode = ''
let clearTimer = 0
export function carryTicket(ticket:string) {
  clearTimeout(clearTimer)
  nextCode = ticket
  clearTimer = window.setTimeout(() => { nextCode = '' }, 15000)
}
export function takeTicket() {
  clearTimeout(clearTimer)
  const ticket = nextCode
  nextCode = ''
  return ticket
}
