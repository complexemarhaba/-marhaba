import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'حدث خطأ غير متوقع في النظام.',
    };
  }

  render() {
    if (this.state.hasError) {
      let friendlyMessage = 'تعذر إتمام العملية بسبب خطأ في الاتصال أو الصلاحيات.';
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string; operationType?: string };
        if (parsed.error) {
          friendlyMessage = `خطأ في قاعدة البيانات (${parsed.operationType || 'عملية'}): ${parsed.error}`;
        }
      } catch {
        friendlyMessage = this.state.message;
      }

      return (
        <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-6" dir="rtl">
          <div className="max-w-lg w-full bg-white border border-[#E5D7B8] rounded-xl p-8 text-center">
            <div className="w-12 h-12 mx-auto mb-4 rounded-lg bg-[#FEF2F2] border border-[#FECACA] flex items-center justify-center text-[#991B1B]">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-[#18181B] mb-2">حدث خطأ غير متوقع</h2>
            <p className="text-sm text-[#57534E] leading-relaxed mb-6 break-words">
              {friendlyMessage}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#991B1B] text-white text-sm font-semibold rounded-lg hover:bg-[#7F1D1D] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>إعادة تحميل الصفحة / Reload</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
