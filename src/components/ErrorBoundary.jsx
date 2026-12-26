import { Component } from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'Unexpected application error.',
    };
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F3F3F2] flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-2xl bg-white border border-[#E5E5E3] p-6 sm:p-8 shadow-sm text-center space-y-4">
            <div className="w-11 h-11 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-[#0A0A0A]">
                Something went wrong
              </h1>
              <p className="mt-1 text-sm text-[#6B6B6A]">
                {this.state.message}
              </p>
            </div>
            <button
              type="button"
              onClick={this.handleReload}
              className="w-full min-h-[44px] rounded-xl bg-[#0A0A0A] hover:bg-[#1F1F1F] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
            >
              <RotateCw className="w-4 h-4" />
              <span>Reload Control Panel</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
