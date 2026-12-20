<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import { data } from '../notes.data.mts'

/* ---------------- 数据 ---------------- */
const total = data.total
const catCount = (name: string) => data.categories.find((c) => c.name === name)?.count ?? 0
const firstNote = (cat: string) => data.notes.find((n) => n.category === cat)?.url

const modules = computed(() => [
  {
    code: '0x01',
    name: 'Python',
    desc: '语法机制、面向对象、装饰器、文件读写与异常处理。',
    count: catCount('python'),
    link: firstNote('python') ?? '/学习笔记/',
    tags: ['OOP', 'Decorator', 'I/O']
  },
  {
    code: '0x02',
    name: '文献阅读',
    desc: '论文精读与研究记录，追踪前沿方法与实验细节。',
    count: catCount('文献阅读'),
    link: firstNote('文献阅读') ?? '/学习笔记/',
    tags: ['Paper', 'Research']
  },
  {
    code: '0x03',
    name: '学习笔记',
    desc: '按多级目录归档的全部技术笔记，像文件系统一样浏览。',
    count: data.notes.filter((n) => n.section === '学习笔记').length,
    link: '/学习笔记/',
    tags: ['Archive', 'Index']
  },
  {
    code: '0x04',
    name: '随笔',
    desc: '日常思考、阶段性总结与个人规划。',
    count: data.notes.filter((n) => n.section === '随笔').length,
    link: '/随笔/',
    tags: ['Thoughts', 'Log']
  }
])

const streamA = computed(() => {
  const list = data.notes.filter((_, i) => i % 2 === 0)
  return [...list, ...list]
})
const streamB = computed(() => {
  const list = data.notes.filter((_, i) => i % 2 === 1)
  return [...list, ...list]
})

const startLink = computed(() => firstNote('python') ?? '/学习笔记/')

/* ---------------- 打字机副标题 ---------------- */
const phrases = [
  '记录学习笔记与日常思考',
  'Python · 科研 · 文献阅读',
  '把知识编译成可检索的系统',
  'Stay curious. Keep building.'
]
const typed = ref(phrases[0])

/* ---------------- 终端动画 ---------------- */
type Line = { kind: 'cmd' | 'out'; text: string }
const script: Line[] = [
  { kind: 'cmd', text: 'whoami' },
  { kind: 'out', text: 'graduate_student · lifelong learner' },
  { kind: 'cmd', text: 'ls ./notes' },
  { kind: 'out', text: 'python/   文献阅读/   随笔/' },
  { kind: 'cmd', text: 'kb stats --all' },
  { kind: 'out', text: `✔ ${total} notes indexed · ${data.categories.length} 个分类` },
  { kind: 'cmd', text: 'python -c "import this" | head -1' },
  { kind: 'out', text: 'Beautiful is better than ugly.' }
]
const termLines = ref<Line[]>([])
const termCursorLine = ref(0)

/* ---------------- 数字滚动 ---------------- */
const shownTotal = ref(0)
const shownCats = ref(0)
const shownDays = ref(0)
const daysSince = Math.max(1, Math.floor((Date.now() - new Date('2025-09-01').getTime()) / 864e5))

/* ---------------- 交互 ---------------- */
const openSearch = () => {
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, metaKey: true }))
}

const onCardMove = (e: MouseEvent) => {
  const el = e.currentTarget as HTMLElement
  const r = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${e.clientX - r.left}px`)
  el.style.setProperty('--my', `${e.clientY - r.top}px`)
}

/* ---------------- 粒子网络背景 ---------------- */
const canvas = ref<HTMLCanvasElement | null>(null)
const hero = ref<HTMLElement | null>(null)
const timers: number[] = []
let raf = 0
let alive = true
const sleep = (ms: number) => new Promise<void>((r) => timers.push(window.setTimeout(r, ms)))

function startParticles(reduced: boolean) {
  const cvs = canvas.value
  const host = hero.value
  if (!cvs || !host) return () => {}
  const ctx = cvs.getContext('2d')!
  let w = 0
  let h = 0
  let dpr = 1
  const mouse = { x: -9999, y: -9999 }
  type P = { x: number; y: number; vx: number; vy: number; r: number; c: string }
  let ps: P[] = []
  const colors = ['34,211,238', '139,92,246', '56,189,248']

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    w = host.clientWidth
    h = host.clientHeight
    cvs.width = w * dpr
    cvs.height = h * dpr
    cvs.style.width = w + 'px'
    cvs.style.height = h + 'px'
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const n = Math.min(130, Math.floor((w * h) / 11000))
    ps = Array.from({ length: n }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.6 + 0.6,
      c: colors[Math.floor(Math.random() * colors.length)]
    }))
  }

  const draw = () => {
    ctx.clearRect(0, 0, w, h)
    const LINK = 130
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i]
      if (!reduced) {
        p.x += p.vx
        p.y += p.vy
        if (p.x < 0 || p.x > w) p.vx *= -1
        if (p.y < 0 || p.y > h) p.vy *= -1
        const dx = mouse.x - p.x
        const dy = mouse.y - p.y
        const d = Math.hypot(dx, dy)
        if (d < 180 && d > 0) {
          p.x += (dx / d) * 0.25
          p.y += (dy / d) * 0.25
        }
      }
      for (let j = i + 1; j < ps.length; j++) {
        const q = ps[j]
        const d = Math.hypot(p.x - q.x, p.y - q.y)
        if (d < LINK) {
          ctx.strokeStyle = `rgba(${p.c},${(1 - d / LINK) * 0.22})`
          ctx.lineWidth = 0.6
          ctx.beginPath()
          ctx.moveTo(p.x, p.y)
          ctx.lineTo(q.x, q.y)
          ctx.stroke()
        }
      }
      const md = Math.hypot(p.x - mouse.x, p.y - mouse.y)
      if (md < 200) {
        ctx.strokeStyle = `rgba(34,211,238,${(1 - md / 200) * 0.55})`
        ctx.lineWidth = 0.8
        ctx.beginPath()
        ctx.moveTo(p.x, p.y)
        ctx.lineTo(mouse.x, mouse.y)
        ctx.stroke()
      }
      ctx.fillStyle = `rgba(${p.c},0.9)`
      ctx.shadowColor = `rgba(${p.c},0.9)`
      ctx.shadowBlur = 8
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0
    }
    if (!reduced && alive) raf = requestAnimationFrame(draw)
  }

  const onMove = (e: MouseEvent) => {
    const r = host.getBoundingClientRect()
    mouse.x = e.clientX - r.left
    mouse.y = e.clientY - r.top
  }
  const onLeave = () => {
    mouse.x = mouse.y = -9999
  }

  resize()
  draw()
  window.addEventListener('resize', resize)
  host.addEventListener('mousemove', onMove)
  host.addEventListener('mouseleave', onLeave)
  return () => {
    cancelAnimationFrame(raf)
    window.removeEventListener('resize', resize)
    host.removeEventListener('mousemove', onMove)
    host.removeEventListener('mouseleave', onLeave)
  }
}

async function runTyping() {
  let i = 0
  while (alive) {
    const full = phrases[i % phrases.length]
    for (let k = typed.value.length; k >= 0 && alive; k--) {
      typed.value = typed.value.slice(0, k)
      await sleep(28)
    }
    for (let k = 1; k <= full.length && alive; k++) {
      typed.value = full.slice(0, k)
      await sleep(90)
    }
    await sleep(2200)
    i++
  }
}

async function runTerminal() {
  while (alive) {
    termLines.value = []
    for (const line of script) {
      if (!alive) return
      termLines.value.push({ kind: line.kind, text: '' })
      termCursorLine.value = termLines.value.length - 1
      const cur = termLines.value[termLines.value.length - 1]
      if (line.kind === 'cmd') {
        for (let k = 1; k <= line.text.length && alive; k++) {
          cur.text = line.text.slice(0, k)
          await sleep(45 + Math.random() * 50)
        }
        await sleep(350)
      } else {
        cur.text = line.text
        await sleep(650)
      }
    }
    termLines.value.push({ kind: 'cmd', text: '' })
    termCursorLine.value = termLines.value.length - 1
    await sleep(4500)
  }
}

function countUp(target: { value: number }, to: number, dur = 1600) {
  const start = performance.now()
  const step = (t: number) => {
    const k = Math.min(1, (t - start) / dur)
    target.value = Math.round(to * (1 - Math.pow(1 - k, 3)))
    if (k < 1 && alive) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}

let stopParticles: () => void = () => {}
let io: IntersectionObserver | null = null

onMounted(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  stopParticles = startParticles(reduced)

  if (reduced) {
    termLines.value = script.map((l) => ({ ...l }))
    termCursorLine.value = script.length - 1
    shownTotal.value = total
    shownCats.value = data.categories.length
    shownDays.value = daysSince
  } else {
    runTyping()
    runTerminal()
    countUp(shownTotal, total)
    countUp(shownCats, data.categories.length, 1200)
    countUp(shownDays, daysSince, 2000)
  }

  io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('in')
          io?.unobserve(en.target)
        }
      })
    },
    { threshold: 0.15 }
  )
  document.querySelectorAll('.th-reveal').forEach((el) => io!.observe(el))
})

onBeforeUnmount(() => {
  alive = false
  stopParticles()
  timers.forEach(clearTimeout)
  io?.disconnect()
})
</script>

<template>
  <div class="th">
    <!-- ================= HERO ================= -->
    <section ref="hero" class="th-hero">
      <canvas ref="canvas" class="th-canvas" aria-hidden="true" />
      <div class="th-orb th-orb--a" aria-hidden="true" />
      <div class="th-orb th-orb--b" aria-hidden="true" />
      <div class="th-gridfloor" aria-hidden="true" />
      <div class="th-scan" aria-hidden="true" />

      <div class="th-hero__inner">
        <div class="th-hero__text">
          <div class="th-badge">
            <span class="th-badge__dot" />
            SYSTEM ONLINE
            <span class="th-badge__sep">//</span>
            KNOWLEDGE_BASE
          </div>

          <h1 class="th-title">
            <span class="th-glitch" data-text="我的个人">我的个人</span>
            <span class="th-title__grad">知识库</span>
          </h1>

          <p class="th-typed">
            <span class="th-typed__prompt">&gt;_</span>
            <span>{{ typed }}</span><span class="th-caret" />
          </p>

          <p class="th-tagline">
            按文件夹整理的在线笔记系统 —— 结构化归档、全文检索、随时随地访问。
          </p>

          <div class="th-actions">
            <a class="th-btn th-btn--primary" :href="withBase(startLink)">
              <span>开始阅读笔记</span>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path fill="currentColor" d="M13.2 5.3 19.9 12l-6.7 6.7-1.4-1.4 4.3-4.3H4v-2h12.1l-4.3-4.3z" />
              </svg>
            </a>
            <button class="th-btn th-btn--ghost" type="button" @click="openSearch">
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <path fill="currentColor" d="M10 2a8 8 0 0 1 6.3 12.9l5.4 5.4-1.4 1.4-5.4-5.4A8 8 0 1 1 10 2m0 2a6 6 0 1 0 0 12 6 6 0 0 0 0-12" />
              </svg>
              <span>搜索笔记</span>
              <kbd>Ctrl K</kbd>
            </button>
          </div>
        </div>

        <!-- 终端窗口 -->
        <div class="th-term" aria-label="终端演示">
          <div class="th-term__bar">
            <i style="background:#ff5f57" /><i style="background:#febc2e" /><i style="background:#28c840" />
            <span class="th-term__title">~/knowledge-base — zsh</span>
          </div>
          <div class="th-term__body">
            <div v-for="(l, i) in termLines" :key="i" class="th-term__line" :class="l.kind">
              <template v-if="l.kind === 'cmd'">
                <span class="th-term__ps">➜</span>
                <span class="th-term__path">notes</span>
                <span class="th-term__cmd">{{ l.text }}</span>
              </template>
              <template v-else>{{ l.text }}</template>
              <span v-if="i === termCursorLine" class="th-term__cursor" />
            </div>
          </div>
          <div class="th-term__glow" aria-hidden="true" />
        </div>
      </div>

      <div class="th-scroll" aria-hidden="true">
        <span />
        SCROLL
      </div>
    </section>

    <!-- ================= STATS ================= -->
    <section class="th-stats th-reveal">
      <div class="th-stat">
        <div class="th-stat__num">{{ String(shownTotal).padStart(3, '0') }}</div>
        <div class="th-stat__label">NOTES · 篇笔记</div>
      </div>
      <div class="th-stat">
        <div class="th-stat__num">{{ String(shownCats).padStart(2, '0') }}</div>
        <div class="th-stat__label">CATEGORIES · 个分类</div>
      </div>
      <div class="th-stat">
        <div class="th-stat__num">{{ shownDays }}</div>
        <div class="th-stat__label">DAYS · 持续记录</div>
      </div>
      <div class="th-stat">
        <div class="th-stat__num">∞</div>
        <div class="th-stat__label">CURIOSITY · 好奇心</div>
      </div>
    </section>

    <!-- ================= MODULES ================= -->
    <section class="th-section">
      <header class="th-head th-reveal">
        <span class="th-head__idx">// 01</span>
        <h2>知识模块 <small>MODULES</small></h2>
      </header>
      <div class="th-cards">
        <a
          v-for="(m, i) in modules"
          :key="m.name"
          class="th-card th-reveal"
          :style="{ transitionDelay: i * 80 + 'ms' }"
          :href="withBase(m.link)"
          @mousemove="onCardMove"
        >
          <div class="th-card__top">
            <span class="th-card__code">{{ m.code }}</span>
            <span class="th-card__count">{{ m.count }} <em>notes</em></span>
          </div>
          <h3 class="th-card__name">{{ m.name }}</h3>
          <p class="th-card__desc">{{ m.desc }}</p>
          <div class="th-card__tags">
            <span v-for="t in m.tags" :key="t">#{{ t }}</span>
          </div>
          <span class="th-card__arrow">→</span>
        </a>
      </div>
    </section>

    <!-- ================= STREAM ================= -->
    <section v-if="data.notes.length" class="th-section th-section--stream">
      <header class="th-head th-reveal">
        <span class="th-head__idx">// 02</span>
        <h2>数据流 <small>NOTE STREAM</small></h2>
      </header>
      <div class="th-stream th-reveal">
        <div class="th-stream__row">
          <div class="th-stream__track">
            <a v-for="(n, i) in streamA" :key="'a' + i" class="th-chip" :href="withBase(n.url)">
              <b>{{ n.category }}</b>{{ n.title }}
            </a>
          </div>
        </div>
        <div class="th-stream__row">
          <div class="th-stream__track th-stream__track--rev">
            <a v-for="(n, i) in streamB" :key="'b' + i" class="th-chip" :href="withBase(n.url)">
              <b>{{ n.category }}</b>{{ n.title }}
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- ================= FEATURES ================= -->
    <section class="th-section">
      <header class="th-head th-reveal">
        <span class="th-head__idx">// 03</span>
        <h2>系统能力 <small>CAPABILITIES</small></h2>
      </header>
      <div class="th-feats">
        <div class="th-feat th-reveal">
          <div class="th-feat__icon">
            <svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M3 4h7l2 2h9v14H3zm2 4v10h14V8z" /></svg>
          </div>
          <h4>结构化归档</h4>
          <p>像本地文件系统一样用多级目录管理所有 Markdown 笔记。</p>
        </div>
        <div class="th-feat th-reveal" style="transition-delay: 90ms">
          <div class="th-feat__icon">
            <svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M10 2a8 8 0 0 1 6.3 12.9l5.4 5.4-1.4 1.4-5.4-5.4A8 8 0 1 1 10 2m0 2a6 6 0 1 0 0 12 6 6 0 0 0 0-12" /></svg>
          </div>
          <h4>实时检索</h4>
          <p>本地全文搜索，毫秒级定位任意知识点，支持暗黑模式。</p>
        </div>
        <div class="th-feat th-reveal" style="transition-delay: 180ms">
          <div class="th-feat__icon">
            <svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20m6.9 6A8 8 0 0 0 15 4.6c.6 1 1 2.2 1.3 3.4zM12 4c-.8 1.2-1.5 2.5-1.9 4h3.8c-.4-1.5-1.1-2.8-1.9-4M4.3 14h3.4a16 16 0 0 1 0-4H4.3a8 8 0 0 0 0 4m.8 2A8 8 0 0 0 9 19.4c-.6-1-1-2.2-1.3-3.4zm2.6-8c.3-1.2.7-2.4 1.3-3.4A8 8 0 0 0 5.1 8zM12 20c.8-1.2 1.5-2.5 1.9-4h-3.8c.4 1.5 1.1 2.8 1.9 4m2.3-6a14 14 0 0 0 0-4H9.7a14 14 0 0 0 0 4zm.7 5.4a8 8 0 0 0 3.9-3.4h-2.6c-.3 1.2-.7 2.4-1.3 3.4m1.3-5.4h3.4a8 8 0 0 0 0-4h-3.4a16 16 0 0 1 0 4" /></svg>
          </div>
          <h4>随时访问</h4>
          <p>推送即自动部署到公开网址，电脑和手机打开链接即可阅读。</p>
        </div>
      </div>
    </section>

    <footer class="th-foot">
      <span class="th-foot__line" />
      <code>&lt;/&gt; built with VitePress · compiled by curiosity · {{ new Date().getFullYear() }}</code>
    </footer>
  </div>
</template>

<style scoped>
.th {
  --c1: #22d3ee;
  --c2: #8b5cf6;
  --c3: #38bdf8;
  --fg: #e6f1ff;
  --mut: rgba(230, 241, 255, 0.6);
  --line: rgba(34, 211, 238, 0.14);
  --mono: 'JetBrains Mono', 'Fira Code', 'Cascadia Code', Consolas, monospace;
  position: relative;
  color: var(--fg);
  background: #04060f;
  overflow: hidden;
}

/* ================= HERO ================= */
.th-hero {
  position: relative;
  min-height: 100vh;
  margin-top: calc(-1 * var(--vp-nav-height));
  padding: calc(var(--vp-nav-height) + 40px) 24px 120px;
  display: flex;
  align-items: center;
  overflow: hidden;
  background:
    radial-gradient(ellipse 80% 60% at 50% -10%, rgba(34, 211, 238, 0.12), transparent 60%),
    radial-gradient(ellipse 60% 50% at 100% 100%, rgba(139, 92, 246, 0.12), transparent 60%),
    #04060f;
}
.th-canvas {
  position: absolute;
  inset: 0;
  z-index: 0;
}
.th-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(90px);
  opacity: 0.45;
  z-index: 0;
  animation: orb 14s ease-in-out infinite alternate;
}
.th-orb--a {
  width: 460px;
  height: 460px;
  background: #0891b2;
  top: -120px;
  left: -120px;
}
.th-orb--b {
  width: 520px;
  height: 520px;
  background: #6d28d9;
  bottom: -200px;
  right: -140px;
  animation-delay: -7s;
}
@keyframes orb {
  to {
    transform: translate(80px, 60px) scale(1.15);
  }
}
.th-gridfloor {
  position: absolute;
  left: -50%;
  right: -50%;
  bottom: -10%;
  height: 55%;
  z-index: 0;
  background-image:
    linear-gradient(rgba(34, 211, 238, 0.28) 1px, transparent 1px),
    linear-gradient(90deg, rgba(34, 211, 238, 0.28) 1px, transparent 1px);
  background-size: 60px 60px;
  transform: perspective(500px) rotateX(62deg);
  transform-origin: center top;
  mask-image: linear-gradient(to bottom, transparent, #000 30%, #000 60%, transparent);
  -webkit-mask-image: linear-gradient(to bottom, transparent, #000 30%, #000 60%, transparent);
  animation: grid 3s linear infinite;
  opacity: 0.55;
}
@keyframes grid {
  to {
    background-position: 0 60px;
  }
}
.th-scan {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background: repeating-linear-gradient(to bottom, rgba(255, 255, 255, 0.025) 0 1px, transparent 1px 3px);
}
.th-scan::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  height: 140px;
  background: linear-gradient(to bottom, transparent, rgba(34, 211, 238, 0.06), transparent);
  animation: sweep 7s linear infinite;
}
@keyframes sweep {
  from {
    top: -140px;
  }
  to {
    top: 100%;
  }
}

.th-hero__inner {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  gap: 56px;
  align-items: center;
}

.th-badge {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 6px 14px;
  font: 600 12px/1 var(--mono);
  letter-spacing: 0.14em;
  color: var(--c1);
  border: 1px solid rgba(34, 211, 238, 0.35);
  border-radius: 999px;
  background: rgba(34, 211, 238, 0.06);
  box-shadow: 0 0 24px rgba(34, 211, 238, 0.15) inset;
}
.th-badge__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #34d399;
  box-shadow: 0 0 10px #34d399;
  animation: pulse 1.6s ease-in-out infinite;
}
.th-badge__sep {
  opacity: 0.4;
}
@keyframes pulse {
  50% {
    opacity: 0.3;
    transform: scale(0.8);
  }
}

.th-title {
  margin: 28px 0 18px;
  font-size: clamp(44px, 7vw, 88px);
  line-height: 1.05;
  font-weight: 900;
  letter-spacing: -0.02em;
  display: flex;
  flex-wrap: wrap;
  gap: 0 0.15em;
}
.th-title__grad {
  background: linear-gradient(100deg, var(--c1) 0%, var(--c3) 35%, var(--c2) 70%, #f0abfc 100%);
  background-size: 200% auto;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: shine 6s linear infinite;
  filter: drop-shadow(0 0 24px rgba(34, 211, 238, 0.35));
}
@keyframes shine {
  to {
    background-position: 200% center;
  }
}
.th-glitch {
  position: relative;
  color: #fff;
  text-shadow: 0 0 30px rgba(255, 255, 255, 0.15);
}
.th-glitch::before,
.th-glitch::after {
  content: attr(data-text);
  position: absolute;
  inset: 0;
  overflow: hidden;
}
.th-glitch::before {
  color: var(--c1);
  transform: translate(-2px, 0);
  clip-path: inset(0 0 60% 0);
  animation: glitch 4s infinite steps(1);
  mix-blend-mode: screen;
}
.th-glitch::after {
  color: #f472b6;
  transform: translate(2px, 0);
  clip-path: inset(55% 0 0 0);
  animation: glitch 4s infinite steps(1) reverse;
  mix-blend-mode: screen;
}
@keyframes glitch {
  0%, 86%, 100% { opacity: 0; transform: translate(0, 0); }
  87% { opacity: 1; transform: translate(-4px, 1px); clip-path: inset(10% 0 70% 0); }
  89% { opacity: 1; transform: translate(4px, -1px); clip-path: inset(60% 0 15% 0); }
  91% { opacity: 1; transform: translate(-2px, 2px); clip-path: inset(35% 0 40% 0); }
  93% { opacity: 0; }
}

.th-typed {
  font: 500 clamp(17px, 2vw, 22px) / 1.5 var(--mono);
  color: var(--fg);
  min-height: 1.6em;
  margin: 0;
}
.th-typed__prompt {
  color: var(--c1);
  margin-right: 10px;
}
.th-caret {
  display: inline-block;
  width: 0.55em;
  height: 1.1em;
  margin-left: 4px;
  vertical-align: -0.18em;
  background: var(--c1);
  box-shadow: 0 0 10px var(--c1);
  animation: blink 1s steps(1) infinite;
}
@keyframes blink {
  50% {
    opacity: 0;
  }
}
.th-tagline {
  margin: 18px 0 0;
  max-width: 520px;
  color: var(--mut);
  font-size: 15px;
  line-height: 1.8;
}

.th-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 36px;
}
.th-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  height: 48px;
  padding: 0 24px;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  text-decoration: none !important;
  cursor: pointer;
  transition: transform 0.25s, box-shadow 0.25s, background 0.25s, border-color 0.25s;
}
.th-btn--primary {
  color: #02121a !important;
  background: linear-gradient(100deg, var(--c1), var(--c3) 50%, var(--c2));
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.1) inset, 0 10px 40px -8px rgba(34, 211, 238, 0.6);
  overflow: hidden;
}
.th-btn--primary::after {
  content: '';
  position: absolute;
  top: 0;
  left: -60%;
  width: 40%;
  height: 100%;
  background: linear-gradient(100deg, transparent, rgba(255, 255, 255, 0.55), transparent);
  transform: skewX(-20deg);
  animation: btnshine 3.2s ease-in-out infinite;
}
@keyframes btnshine {
  0%, 60% { left: -60%; }
  100% { left: 130%; }
}
.th-btn--primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.2) inset, 0 16px 50px -6px rgba(34, 211, 238, 0.8);
}
.th-btn--primary svg {
  transition: transform 0.25s;
}
.th-btn--primary:hover svg {
  transform: translateX(4px);
}
.th-btn--ghost {
  color: var(--fg);
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(34, 211, 238, 0.3);
  backdrop-filter: blur(8px);
}
.th-btn--ghost:hover {
  border-color: var(--c1);
  background: rgba(34, 211, 238, 0.08);
  box-shadow: 0 0 24px rgba(34, 211, 238, 0.25);
  transform: translateY(-2px);
}
.th-btn kbd {
  font: 500 11px/1 var(--mono);
  padding: 4px 6px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  color: var(--mut);
}

/* ---- 终端 ---- */
.th-term {
  position: relative;
  border-radius: 16px;
  background: rgba(8, 12, 28, 0.72);
  border: 1px solid rgba(34, 211, 238, 0.22);
  backdrop-filter: blur(14px);
  box-shadow: 0 30px 80px -20px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(139, 92, 246, 0.08);
  transform: perspective(1200px) rotateY(-8deg) rotateX(4deg);
  transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
  animation: float 6s ease-in-out infinite;
}
.th-term:hover {
  transform: perspective(1200px) rotateY(0) rotateX(0);
}
@keyframes float {
  50% {
    translate: 0 -10px;
  }
}
.th-term__bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--line);
}
.th-term__bar i {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}
.th-term__title {
  margin-left: auto;
  margin-right: auto;
  padding-right: 52px;
  font: 12px var(--mono);
  color: var(--mut);
}
.th-term__body {
  padding: 18px 20px 22px;
  min-height: 300px;
  font: 14px/1.9 var(--mono);
}
.th-term__line.out {
  color: #86efac;
  padding-left: 4px;
}
.th-term__ps {
  color: #34d399;
  margin-right: 8px;
}
.th-term__path {
  color: var(--c1);
  margin-right: 10px;
}
.th-term__cmd {
  color: var(--fg);
}
.th-term__cursor {
  display: inline-block;
  width: 8px;
  height: 16px;
  margin-left: 4px;
  vertical-align: -3px;
  background: var(--fg);
  animation: blink 1s steps(1) infinite;
}
.th-term__glow {
  position: absolute;
  inset: -1px;
  border-radius: 16px;
  pointer-events: none;
  padding: 1px;
  background: conic-gradient(from var(--a, 0deg), transparent 0 70%, var(--c1) 80%, var(--c2) 90%, transparent);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  animation: spin 5s linear infinite;
}
@property --a {
  syntax: '<angle>';
  initial-value: 0deg;
  inherits: false;
}
@keyframes spin {
  to {
    --a: 360deg;
  }
}

.th-scroll {
  position: absolute;
  z-index: 2;
  left: 50%;
  bottom: 28px;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  font: 10px var(--mono);
  letter-spacing: 0.3em;
  color: var(--mut);
}
.th-scroll span {
  width: 1px;
  height: 40px;
  background: linear-gradient(var(--c1), transparent);
  animation: drop 2s ease-in-out infinite;
  transform-origin: top;
}
@keyframes drop {
  0% { transform: scaleY(0); opacity: 1; }
  70% { transform: scaleY(1); opacity: 1; }
  100% { transform: scaleY(1); opacity: 0; }
}

/* ================= STATS ================= */
.th-stats {
  position: relative;
  z-index: 2;
  max-width: 1200px;
  margin: -40px auto 0;
  padding: 0 24px;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1px;
}
.th-stat {
  padding: 28px 24px;
  text-align: center;
  background: rgba(10, 16, 34, 0.75);
  border: 1px solid var(--line);
  backdrop-filter: blur(10px);
}
.th-stat:first-child {
  border-radius: 14px 0 0 14px;
}
.th-stat:last-child {
  border-radius: 0 14px 14px 0;
}
.th-stat__num {
  font: 700 40px/1 var(--mono);
  background: linear-gradient(180deg, #fff, var(--c1));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  text-shadow: 0 0 30px rgba(34, 211, 238, 0.25);
}
.th-stat__label {
  margin-top: 10px;
  font: 11px var(--mono);
  letter-spacing: 0.12em;
  color: var(--mut);
}

/* ================= SECTIONS ================= */
.th-section {
  position: relative;
  max-width: 1200px;
  margin: 0 auto;
  padding: 110px 24px 0;
}
.th-head {
  display: flex;
  align-items: baseline;
  gap: 18px;
  margin-bottom: 36px;
}
.th-head__idx {
  font: 600 14px var(--mono);
  color: var(--c1);
}
.th-head h2 {
  margin: 0;
  border: 0;
  padding: 0;
  font-size: 30px;
  font-weight: 800;
  color: #fff;
  letter-spacing: 0;
}
.th-head h2 small {
  margin-left: 10px;
  font: 500 12px var(--mono);
  letter-spacing: 0.25em;
  color: var(--mut);
}
.th-head::after {
  content: '';
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, var(--line), transparent);
}

/* ---- cards ---- */
.th-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 18px;
}
.th-card {
  --mx: 50%;
  --my: 50%;
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 24px 22px 22px;
  min-height: 250px;
  border-radius: 16px;
  color: var(--fg) !important;
  text-decoration: none !important;
  background: rgba(10, 16, 34, 0.6);
  border: 1px solid var(--line);
  overflow: hidden;
  transition: transform 0.35s, border-color 0.35s, box-shadow 0.35s, opacity 0.8s, translate 0.8s;
}
.th-card::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(300px circle at var(--mx) var(--my), rgba(34, 211, 238, 0.16), transparent 60%);
  opacity: 0;
  transition: opacity 0.3s;
}
.th-card:hover {
  transform: translateY(-6px);
  border-color: rgba(34, 211, 238, 0.5);
  box-shadow: 0 20px 50px -20px rgba(34, 211, 238, 0.45);
}
.th-card:hover::before {
  opacity: 1;
}
.th-card > * {
  position: relative;
}
.th-card__top {
  display: flex;
  justify-content: space-between;
  font: 12px var(--mono);
}
.th-card__code {
  color: var(--c1);
}
.th-card__count {
  color: var(--fg);
}
.th-card__count em {
  font-style: normal;
  color: var(--mut);
}
.th-card__name {
  margin: 26px 0 10px;
  font-size: 22px;
  font-weight: 800;
  color: #fff;
}
.th-card__desc {
  margin: 0;
  flex: 1;
  font-size: 14px;
  line-height: 1.7;
  color: var(--mut);
}
.th-card__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 18px;
}
.th-card__tags span {
  font: 11px var(--mono);
  padding: 3px 8px;
  border-radius: 6px;
  color: var(--c3);
  background: rgba(56, 189, 248, 0.08);
  border: 1px solid rgba(56, 189, 248, 0.15);
}
.th-card__arrow {
  position: absolute !important;
  right: 20px;
  bottom: 18px;
  font-size: 20px;
  color: var(--c1);
  opacity: 0;
  transform: translateX(-8px);
  transition: 0.3s;
}
.th-card:hover .th-card__arrow {
  opacity: 1;
  transform: none;
}

/* ---- stream ---- */
.th-stream {
  display: flex;
  flex-direction: column;
  gap: 14px;
  mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent);
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent);
}
.th-stream__row {
  overflow: hidden;
}
.th-stream__track {
  display: flex;
  gap: 12px;
  width: max-content;
  animation: marquee 60s linear infinite;
}
.th-stream__track--rev {
  animation-direction: reverse;
  animation-duration: 70s;
}
.th-stream__row:hover .th-stream__track {
  animation-play-state: paused;
}
@keyframes marquee {
  to {
    transform: translateX(-50%);
  }
}
.th-chip {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  border-radius: 10px;
  font-size: 14px;
  color: var(--fg) !important;
  text-decoration: none !important;
  background: rgba(10, 16, 34, 0.7);
  border: 1px solid var(--line);
  transition: 0.25s;
  white-space: nowrap;
}
.th-chip b {
  font: 600 11px var(--mono);
  color: var(--c1);
  padding: 2px 6px;
  border-radius: 4px;
  background: rgba(34, 211, 238, 0.1);
}
.th-chip:hover {
  border-color: var(--c1);
  box-shadow: 0 0 20px rgba(34, 211, 238, 0.25);
  color: #fff !important;
}

/* ---- features ---- */
.th-feats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
}
.th-feat {
  padding: 28px 26px;
  border-radius: 16px;
  background: linear-gradient(160deg, rgba(34, 211, 238, 0.06), rgba(139, 92, 246, 0.04) 60%, transparent);
  border: 1px solid var(--line);
  transition: opacity 0.8s, translate 0.8s, border-color 0.3s;
}
.th-feat:hover {
  border-color: rgba(139, 92, 246, 0.45);
}
.th-feat__icon {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 12px;
  color: var(--c1);
  background: rgba(34, 211, 238, 0.08);
  border: 1px solid rgba(34, 211, 238, 0.25);
  box-shadow: 0 0 24px rgba(34, 211, 238, 0.15);
}
.th-feat h4 {
  margin: 18px 0 8px;
  font-size: 18px;
  color: #fff;
}
.th-feat p {
  margin: 0;
  font-size: 14px;
  line-height: 1.7;
  color: var(--mut);
}

/* ---- footer ---- */
.th-foot {
  max-width: 1200px;
  margin: 0 auto;
  padding: 100px 24px 48px;
  text-align: center;
}
.th-foot__line {
  display: block;
  height: 1px;
  margin-bottom: 28px;
  background: linear-gradient(90deg, transparent, var(--c1), var(--c2), transparent);
  opacity: 0.5;
}
.th-foot code {
  font: 12px var(--mono);
  color: var(--mut);
  background: none;
}

/* ---- reveal ---- */
.th-reveal {
  opacity: 0;
  translate: 0 30px;
  transition: opacity 0.8s ease, translate 0.8s ease;
}
.th-reveal.in {
  opacity: 1;
  translate: 0 0;
}

/* ================= RESPONSIVE ================= */
@media (max-width: 1024px) {
  .th-cards {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (max-width: 900px) {
  .th-hero__inner {
    grid-template-columns: 1fr;
    gap: 44px;
  }
  .th-term {
    transform: none;
  }
  .th-stats {
    grid-template-columns: repeat(2, 1fr);
  }
  .th-stat:nth-child(n) {
    border-radius: 0;
  }
  .th-feats {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 560px) {
  .th-cards {
    grid-template-columns: 1fr;
  }
  .th-term__body {
    min-height: 260px;
    font-size: 12.5px;
  }
  .th-head h2 small {
    display: none;
  }
  .th-stat__num {
    font-size: 32px;
  }
  .th-stat {
    padding: 22px 10px;
  }
  .th-stat__label {
    font-size: 10px;
    letter-spacing: 0.04em;
    white-space: nowrap;
  }
}

@media (prefers-reduced-motion: reduce) {
  .th *,
  .th *::before,
  .th *::after {
    animation: none !important;
  }
  .th-reveal {
    opacity: 1;
    translate: none;
  }
}
</style>
