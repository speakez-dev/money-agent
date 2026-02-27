import Link from 'next/link'
import { TrendingUp, BarChart2, Shield, Zap, ArrowRight } from 'lucide-react'

const features = [
  {
    icon: <TrendingUp size={24} className="text-emerald-500" />,
    title: '案件管理',
    desc: '副業・投資・フリーランスなど、あらゆる収益案件を一元管理。ステータスやカテゴリで整理できます。',
  },
  {
    icon: <BarChart2 size={24} className="text-blue-500" />,
    title: '収益分析',
    desc: '案件ごとの予想収益をグラフで可視化。月別・カテゴリ別に収益シミュレーションを実施できます。',
  },
  {
    icon: <Shield size={24} className="text-purple-500" />,
    title: 'セキュア認証',
    desc: 'Google OAuthによる安全なログイン。あなたのデータは暗号化して保護されます。',
  },
  {
    icon: <Zap size={24} className="text-yellow-500" />,
    title: '収益プラン',
    desc: '目標金額と期間を設定して収益プランを作成。実績との差を把握し行動を最適化できます。',
  },
]

export default function TopPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50">
      {/* Header */}
      <header className="border-b border-white/60 bg-white/70 backdrop-blur sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl text-emerald-600">
            <TrendingUp size={24} />
            <span>MoneyAgent</span>
          </div>
          <Link
            href="/auth"
            className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors"
          >
            ログイン / 登録
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-6">
          <Zap size={12} />
          副業・投資案件管理ツール
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 leading-tight mb-5">
          あなたの副収入を<br />
          <span className="text-emerald-600">見える化</span>して最大化
        </h1>
        <p className="text-lg text-gray-500 max-w-xl mx-auto mb-8">
          MoneyAgentは副業・投資・フリーランス案件を一括管理し、収益シミュレーションで収入を最適化するWebアプリです。
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/auth"
            className="flex items-center gap-2 bg-emerald-600 text-white px-6 py-3 rounded-xl text-base font-semibold hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200"
          >
            無料で始める
            <ArrowRight size={18} />
          </Link>
          <Link
            href="/dashboard"
            className="flex items-center gap-2 border border-gray-300 text-gray-700 px-6 py-3 rounded-xl text-base font-medium hover:bg-gray-50 transition-colors"
          >
            ダッシュボードを見る
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-10">主な機能</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((f, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="mb-3">{f.icon}</div>
              <h3 className="font-semibold text-gray-800 mb-2">{f.title}</h3>
              <p className="text-sm text-gray-500">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="bg-emerald-600 rounded-2xl p-10 text-center text-white">
          <h2 className="text-2xl font-bold mb-3">今すぐ収益管理を始めましょう</h2>
          <p className="text-emerald-100 mb-6 text-sm">Googleアカウントで簡単ログイン。無料でご利用いただけます。</p>
          <Link
            href="/auth"
            className="inline-flex items-center gap-2 bg-white text-emerald-700 font-semibold px-6 py-3 rounded-xl hover:bg-emerald-50 transition-colors"
          >
            Googleでログイン
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <footer className="border-t border-gray-100 py-8 text-center text-sm text-gray-400">
        &copy; {new Date().getFullYear()} MoneyAgent. All rights reserved.
      </footer>
    </div>
  )
}
