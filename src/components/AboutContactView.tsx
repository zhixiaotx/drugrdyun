import { CheckCircle2, Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { pharmaApi } from '../services/api';
import type { Inquiry } from '../types/pharma';

export function AboutContactView() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [topic, setTopic] = useState<Inquiry['topic']>('专论收录申请');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await pharmaApi.submitInquiry({
        name,
        email,
        organization,
        topic,
        message,
      });
      setSubmittedId(res.id);
      setName('');
      setEmail('');
      setOrganization('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : '提交失败，请稍后重试。');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-10 space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Mission & Disclaimer */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h1 className="text-2xl font-bold text-slate-950 dark:text-white">
                关于药研智库平台
              </h1>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                版本 v{typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0'} · {typeof __BUILD_TIME__ !== 'undefined' ? __BUILD_TIME__ : ''}
              </span>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              药研智库致力于为医药院校师生、药品研发工程师、质量保证（QA）、质量控制（QC）及生产验证团队提供免费、开放、高精度的药典检索、工艺工程计算及 GMP 合规标准参考。
            </p>
            <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-bold text-slate-950 dark:text-white">
                收录体系与版本范围
              </h2>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
                <li>药典标准：中国药典 ChP、美国药典 USP-NF、欧洲药典 EP 11.0、英国药典 BP、日本药局方 JP XVIII、印度药典 IP、国际药典 IPh 及德国顺势疗法药典 GHP。</li>
                <li>计算工具：覆盖批次投料折算、停留时间、混合机与料斗容积、胶囊装量与片剂脆碎度等 16 项行业工程公式。</li>
                <li>质量文档：紧跟 ICH Q8–Q12、FDA 21 CFR 211、EU GMP Annex 1/15 及 ALCOA+ 数据完整性指南。</li>
              </ul>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 sm:p-8 space-y-3">
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              技术免责与合规声明
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              本平台提供的药典摘要、SOP 示例模板及计算结果仅作为专业学术交流与工程测算参考。正式药品生产、检验放行及法规申报决策，请务必以现行官方出版的各国法定药典正本及企业经批准的受控质量文件为准。
            </p>
          </div>
        </div>

        {/* Right Inquiry / Monograph Request Form */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-xl font-bold text-slate-950 dark:text-white">
              专论收录申请与技术反馈
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              提交您希望增补的药典品种、SOP 模板需求或计算公式改进建议，后台管理员将实时受理并跟进处理。
            </p>
          </div>

          {submittedId && (
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-md flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div className="text-sm text-emerald-900 dark:text-emerald-200 space-y-1">
                <div className="font-semibold">反馈已成功提交至审核队列</div>
                <div className="text-xs font-mono">工单编号：{submittedId}</div>
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 rounded-md text-xs text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  您的姓名 *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="例如：林致远"
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  联系邮箱 *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:border-blue-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  所属机构 / 部门
                </label>
                <input
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="制药企业 / 药检机构 / 高校"
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  申请与反馈类型
                </label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value as Inquiry['topic'])}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:border-blue-700"
                >
                  <option value="专论收录申请">专论收录申请</option>
                  <option value="SOP/法规咨询">SOP/法规咨询</option>
                  <option value="计算工具建议">计算工具建议</option>
                  <option value="技术合作反馈">技术合作反馈</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                详细需求或建议描述 *
              </label>
              <textarea
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="请说明需增补的原料药/辅料英文名、CAS 号或希望完善的 SOP 章节..."
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:border-blue-700"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {submitting ? '正在提交...' : '提交至后台受理中心'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
