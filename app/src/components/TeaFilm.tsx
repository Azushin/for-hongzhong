import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { tr, useT } from '../hooks/useT'

const savingData = (navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData

export function TeaFilm({active}:{active:boolean}) {
  const video = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [paused, setPaused] = useState(false)
  const [unavailable, setUnavailable] = useState(false)
  const [ready, setReady] = useState(false)
  const t = useT()
  useEffect(() => {
    const film = video.current
    const hero = film?.parentElement
    if (!film || !hero) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = true
    let frame = 0
    function scrollScene() {
      frame = 0
      if (!hero || motion.matches) return
      const {top,height} = hero.getBoundingClientRect()
      const distance = Math.max(0, Math.min(-top, height))
      hero.style.setProperty('--drift', (distance * .15).toFixed(1)+'px')
      hero.style.setProperty('--shade', String(Math.max(.12,1-distance/height*1.65)))
    }
    function scroll() {
      if (!frame && visible && !motion.matches) frame = requestAnimationFrame(scrollScene)
    }
    function update() {
      if (!film || !hero) return
      const still = motion.matches || savingData
      if (motion.matches) {
        hero.style.removeProperty('--drift')
        hero.style.removeProperty('--shade')
      } else scroll()
      // 省流或减少动态效果时只保留封面。浏览器阻止自动播放时可手动播放。
      if (still || !visible || document.hidden || !active || paused) {
        film.pause()
        return
      }
      film.muted = true
      if (!film.hasAttribute('src')) film.src = '/hero-ambient.mp4'
      void film.play().catch(() => {})
    }
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(([entry])=>{
      visible = entry.isIntersecting
      update()
    }) : null
    observer?.observe(hero)
    window.addEventListener('scroll',scroll,{passive:true})
    window.addEventListener('resize',scroll)
    document.addEventListener('visibilitychange',update)
    motion.addEventListener?.('change',update)
    update()
    return () => {
      observer?.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll',scroll)
      window.removeEventListener('resize',scroll)
      document.removeEventListener('visibilitychange',update)
      motion.removeEventListener?.('change',update)
      film.pause()
    }
  },[active,paused])
  function toggle() {
    const film = video.current
    if (!film) return
    if (film.paused) {
      setPaused(false)
      film.muted = true
      void film.play().catch(()=>{})
    } else {
      setPaused(true)
      film.pause()
    }
  }
  return <>
    <video ref={video} muted loop playsInline preload="none" aria-hidden="true" disablePictureInPicture
      className={'tea-film'+(active && ready && !unavailable?' visible':'')}
      onPlaying={()=>{setReady(true);setPlaying(true)}} onPause={()=>setPlaying(false)}
      onError={()=>setUnavailable(true)}/>
    {active && !unavailable && !savingData &&
      <button className="film-toggle" onClick={toggle} aria-label={t(playing
        ? tr('背景動画を一時停止','暂停背景视频','Pause background video')
        : tr('背景動画を再生','播放背景视频','Play background video'))}>
        {playing?<Pause size={15}/>:<Play size={15}/>}
      </button>}
  </>
}
