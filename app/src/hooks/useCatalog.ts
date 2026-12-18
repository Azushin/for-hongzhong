import { useCallback, useEffect, useState } from 'react'

export type Terms = { sellerContact:string, dispatch:string, delivery:string, returns:string }
export type Catalog = { mode:'closed'|'live'|'test'|'demo', available:boolean, stock:number, maxQuantity:number, price:number|null, shipping:number|null, terms:Terms|null }
export const yen=(n:number)=>'¥'+n.toLocaleString('ja-JP')

export function useCatalog(enabled=true) {
  const [catalog,setCatalog]=useState<Catalog|null>(null)
  const [failed,setFailed]=useState(false)
  const [attempt,setAttempt]=useState(0)
  useEffect(()=>{
    if(!enabled)return
    const controller=new AbortController()
    let active=true
    const timeout=window.setTimeout(()=>controller.abort(),12000)
    fetch('/api/shop?action=catalog',{signal:controller.signal,cache:'no-store'}).then(async r=>{
      if(!r.ok)throw Error()
      const result=await r.json()
      if(!['closed','test','demo','live'].includes(result.mode))throw Error()
      if(active)setCatalog(result)
    }).catch(()=>{if(active)setFailed(true)}).finally(()=>window.clearTimeout(timeout))
    return ()=>{active=false;controller.abort();window.clearTimeout(timeout)}
  },[attempt,enabled])
  const reload=useCallback(()=>{setCatalog(null);setFailed(false);setAttempt(a=>a+1)},[])
  return {catalog,failed,reload}
}
