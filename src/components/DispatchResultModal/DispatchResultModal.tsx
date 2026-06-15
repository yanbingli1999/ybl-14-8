import useGameStore from '@/store/useGameStore';
import { CANDY_CONFIG, SHADOW_TRAIN_CONFIG } from '@/data/config';
import { calculateShadowCoins, calculateSubstationCoins, getShadowTotalLoad } from '@/engine/loadingSystem';
import { Coins, Star, CheckCircle, XCircle, TrendingUp, TrendingDown, Ghost, Warehouse } from 'lucide-react';

export default function DispatchResultModal() {
  const { gamePhase, dispatchResult, nextOrder, closeResult, currentOrder, shadowTrain, exchangeShadowForCoins, sendShadowToSubstation } = useGameStore();

  if (gamePhase !== 'result' || !dispatchResult || !currentOrder) return null;

  const { success, matchRate, reward, penalty, mismatches, correctItems, reputationChange, shadowTotalLoad, shadowReputationPenalty, shadowItems } =
    dispatchResult;

  const shadowCoins = calculateShadowCoins(shadowTrain);
  const substationCoins = calculateSubstationCoins(shadowTrain);
  const hasShadowGoods = getShadowTotalLoad(shadowTrain) > 0;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div
        className={`rounded-3xl shadow-2xl w-full max-w-md overflow-hidden transform animate-bounce-in max-h-[90vh] overflow-y-auto
          ${success ? 'bg-gradient-to-br from-green-400 to-emerald-600' : 'bg-gradient-to-br from-red-400 to-rose-600'}`}
      >
        <div className="p-6 text-center">
          <div className="text-6xl mb-4">
            {success ? '🎉' : '😅'}
          </div>
          <h2 className="text-2xl font-bold text-white mb-1">
            {success ? '发车成功！' : '有点小差错...'}
          </h2>
          <p className="text-white/80 text-sm">
            {success ? '糖果已安全送达目的地' : '下次一定能做得更好！'}
          </p>
        </div>

        <div className="bg-white rounded-t-3xl p-6 -mt-2">
          <div className="flex justify-center gap-8 mb-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-800">
                {Math.round(matchRate * 100)}%
              </div>
              <div className="text-xs text-gray-500">匹配度</div>
            </div>
            <div className="w-px bg-gray-200" />
            <div className="text-center">
              <div className={`text-3xl font-bold ${reward > 0 ? 'text-yellow-500' : 'text-gray-400'}`}>
                +{reward}
              </div>
              <div className="text-xs text-gray-500 flex items-center justify-center gap-1">
                <Coins className="w-3 h-3" />
                奖励
              </div>
            </div>
            <div className="w-px bg-gray-200" />
            <div className="text-center">
              <div className={`text-3xl font-bold ${reputationChange >= 0 ? 'text-purple-500' : 'text-red-500'}`}>
                {reputationChange >= 0 ? '+' : ''}{reputationChange}
              </div>
              <div className="text-xs text-gray-500 flex items-center justify-center gap-1">
                <Star className="w-3 h-3" />
                信誉
              </div>
            </div>
          </div>

          {penalty > 0 && (
            <div className="mb-4 p-3 bg-red-50 rounded-xl flex items-center gap-2">
              <XCircle className="w-5 h-5 text-red-500" />
              <span className="text-red-600 text-sm">
                错装罚金: -{penalty} 金币
              </span>
            </div>
          )}

          {correctItems.length > 0 && (
            <div className="mb-4">
              <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
                <CheckCircle className="w-4 h-4 text-green-500" />
                正确送达
              </h4>
              <div className="flex flex-wrap gap-2">
                {correctItems.map((item, i) => (
                  <span
                    key={i}
                    className="flex items-center gap-1 px-2 py-1 bg-green-50 text-green-700 rounded-lg text-sm"
                  >
                    {CANDY_CONFIG[item.candyType].emoji}
                    {item.quantity}个
                  </span>
                ))}
              </div>
            </div>
          )}

          {mismatches.length > 0 && (
            <div className="mb-4">
              <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
                <XCircle className="w-4 h-4 text-red-500" />
                错装或缺货
              </h4>
              <div className="flex flex-wrap gap-2">
                {mismatches.map((item, i) => (
                  <span
                    key={i}
                    className="flex items-center gap-1 px-2 py-1 bg-red-50 text-red-700 rounded-lg text-sm"
                  >
                    {CANDY_CONFIG[item.candyType].emoji}
                    差{item.quantity}个
                  </span>
                ))}
              </div>
            </div>
          )}

          {hasShadowGoods && (
            <div className="mb-4 pt-3 border-t-2 border-purple-100">
              <h4 className="text-sm font-semibold text-purple-700 mb-2 flex items-center gap-1">
                <Ghost className="w-4 h-4 text-purple-500" />
                影子货物结算 — 选择处理方式
              </h4>
              <div className="flex flex-wrap gap-2 mb-3">
                {shadowItems.map((item, i) => (
                  <span
                    key={i}
                    className="flex items-center gap-1 px-2 py-1 bg-purple-50 text-purple-700 rounded-lg text-sm"
                  >
                    {CANDY_CONFIG[item.candyType].emoji}
                    {item.quantity}个
                  </span>
                ))}
              </div>

              {shadowReputationPenalty > 0 ? (
                <div className="mb-3 p-2.5 bg-yellow-50 border border-yellow-200 rounded-xl text-xs text-yellow-700">
                  ⚠️ 影子货物共 <b>{shadowTotalLoad}</b> 件，超过阈值 {SHADOW_TRAIN_CONFIG.REPUTATION_PENALTY_THRESHOLD} 件
                  {shadowReputationPenalty > 0 && <span>，若选择「换金币」将额外扣 <b className="text-red-600">-{shadowReputationPenalty} 信誉</b></span>}
                  <div className="mt-1 text-yellow-600/80">
                    「送副站」可绕开主站检查，不扣信誉但收益较低
                  </div>
                </div>
              ) : (
                <div className="mb-3 p-2.5 bg-green-50 border border-green-200 rounded-xl text-xs text-green-700">
                  ✅ 影子货物共 <b>{shadowTotalLoad}</b> 件，未超过阈值 {SHADOW_TRAIN_CONFIG.REPUTATION_PENALTY_THRESHOLD} 件
                  <span>，两种方式均不会扣信誉</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={exchangeShadowForCoins}
                  className="py-3 px-3 rounded-xl font-bold text-sm flex flex-col items-center justify-center gap-1 bg-gradient-to-br from-yellow-400 to-amber-500 hover:from-yellow-500 hover:to-amber-600 text-white shadow-md hover:scale-[1.02] active:scale-95 transition-all"
                >
                  <div className="flex items-center gap-1">
                    <Coins className="w-4 h-4" />
                    <span className="text-lg">+{shadowCoins}</span>
                  </div>
                  <div className="text-[11px] font-medium opacity-90">换金币（高收益）</div>
                  <div className={`text-[10px] px-2 py-0.5 rounded-full ${shadowReputationPenalty > 0 ? 'bg-red-500/30 text-red-50' : 'bg-green-500/30 text-green-50'}`}>
                    {shadowReputationPenalty > 0 ? `信誉 -${shadowReputationPenalty}` : '信誉 ±0'}
                  </div>
                </button>

                <button
                  onClick={sendShadowToSubstation}
                  className="py-3 px-3 rounded-xl font-bold text-sm flex flex-col items-center justify-center gap-1 bg-gradient-to-br from-blue-400 to-indigo-500 hover:from-blue-500 hover:to-indigo-600 text-white shadow-md hover:scale-[1.02] active:scale-95 transition-all"
                >
                  <div className="flex items-center gap-1">
                    <Warehouse className="w-4 h-4" />
                    <span className="text-lg">+{substationCoins}</span>
                  </div>
                  <div className="text-[11px] font-medium opacity-90">送副站（保密）</div>
                  <div className="text-[10px] px-2 py-0.5 rounded-full bg-green-500/30 text-green-50">
                    信誉 ±0
                  </div>
                </button>
              </div>
            </div>
          )}

          <div className="flex gap-3 mt-6">
            <button
              onClick={closeResult}
              className="flex-1 py-3 px-4 rounded-xl font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
            >
              继续装填
            </button>
            <button
              onClick={nextOrder}
              className={`flex-1 py-3 px-4 rounded-xl font-bold text-white transition-all transform hover:scale-105 active:scale-95
                ${success
                  ? 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600'
                  : 'bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600'
                }`}
            >
              接下一单
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
