import React, { useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { Loader2, ShieldCheck, Trophy, Wallet } from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import {
  GoldenEagleBadge,
  GoogleLogoSvg,
} from '../components/CoinGraphics';

export function LoginScreen() {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        setErrorMsg('Sign-in was canceled. Tap the button below to try again.');
      } else if (code === 'auth/popup-blocked') {
        setErrorMsg('Pop-up was blocked by your browser. Please allow pop-ups and try again.');
      } else {
        setErrorMsg(
          error instanceof Error ? error.message : 'Unable to sign in with Google.',
        );
      }
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen coincash-canvas flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md lg:max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
        {/* Brand Showcase Panel */}
        <div className="text-center lg:text-left px-2">
          <div className="inline-flex items-center gap-3 mb-5">
            <GoldenEagleBadge className="w-14 h-14 drop-shadow-md" />
            <div className="text-left">
              <span className="block text-2xl font-extrabold tracking-tight text-slate-900">
                Coin Cash
              </span>
              <span className="block text-xs font-semibold text-purple-700">
                Gold Coin Rewards Hub
              </span>
            </div>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-[1.12] text-balance mb-3">
            Earn Gold Coins every minute &amp; redeem real rewards.
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6 max-w-md mx-auto lg:mx-0">
            Complete featured offers, try curated apps, invite friends, and climb the live leaderboard.
          </p>

          <div className="grid grid-cols-3 gap-2.5 max-w-md mx-auto lg:mx-0">
            <div className="bg-white/85 backdrop-blur-xs rounded-2xl p-3 border border-purple-100 shadow-xs text-center">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-1.5">
                <Wallet className="w-5 h-5" />
              </div>
              <p className="text-xs font-bold text-slate-900">Instant Wallet</p>
              <p className="text-[11px] text-slate-500">Live coins</p>
            </div>
            <div className="bg-white/85 backdrop-blur-xs rounded-2xl p-3 border border-purple-100 shadow-xs text-center">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto mb-1.5">
                <Trophy className="w-5 h-5" />
              </div>
              <p className="text-xs font-bold text-slate-900">Top Podium</p>
              <p className="text-[11px] text-slate-500">Live ranks</p>
            </div>
            <div className="bg-white/85 backdrop-blur-xs rounded-2xl p-3 border border-purple-100 shadow-xs text-center">
              <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center mx-auto mb-1.5">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <p className="text-xs font-bold text-slate-900">Synced Safe</p>
              <p className="text-[11px] text-slate-500">Google Auth</p>
            </div>
          </div>
        </div>

        {/* Sign-In Card */}
        <div className="bg-white/95 backdrop-blur-md rounded-3xl p-6 sm:p-8 shadow-xl shadow-purple-900/10 border border-purple-100/90">
          <h2 className="text-xl font-extrabold text-slate-900 mb-1.5">
            Sign in to start earning
          </h2>
          <p className="text-sm text-slate-500 mb-6">
            Your coins, completed tasks, and redeem history sync automatically across your devices.
          </p>

          {errorMsg && (
            <div
              role="alert"
              className="mb-4 rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-semibold text-rose-700"
            >
              {errorMsg}
            </div>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleSignIn}
            className="w-full min-h-[52px] rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm px-5 py-3 flex items-center justify-center gap-3 shadow-lg shadow-slate-900/20 active:scale-[0.98] transition-all disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <span className="w-7 h-7 rounded-full bg-white flex items-center justify-center shrink-0">
                  <GoogleLogoSvg className="w-4 h-4" />
                </span>
                <span>Continue with Google</span>
              </>
            )}
          </button>

          <p className="mt-4 text-center text-xs text-slate-400">
            Protected by Firebase Authentication &amp; Cloud Firestore
          </p>
        </div>
      </div>
    </div>
  );
}
