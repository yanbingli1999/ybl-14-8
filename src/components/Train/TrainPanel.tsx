import useGameStore from '@/store/useGameStore';
import CarriageCard from './CarriageCard';
import { getTrainLoadPercentage, getTotalLoad, getTotalCapacity, getShadowTotalLoad } from '@/engine/loadingSystem';
import { CANDY_CONFIG, SHADOW_TRAIN_CONFIG } from '@/data/config';
import { Train as TrainIcon, Ghost } from 'lucide-react';

export default function TrainPanel() {
  const { train, dispatchTrain, gamePhase, isAnimating, moves, shadowTrain, activateShadowTrain } = useGameStore();

  const loadPercent = getTrainLoadPercentage(train);
  const totalLoad = getTotalLoad(train);
  const totalCapacity = getTotalCapacity(train);
  const canDispatch = totalLoad > 0 && gamePhase === 'playing' && !isAnimating;
  const shadowTotal = getShadowTotalLoad(shadowTrain);
  const canActivateShadow = !shadowTrain.active && gamePhase === 'playing' && !isAnimating;

  return (
    <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-4 shadow-lg border-2 border-amber-200">
      <div className="flex items-center gap-2 mb-3">
        <TrainIcon className="w-6 h-6 text-amber-700" />
        <h3 className="text-lg font-bold text-amber-900">{train.name}</h3>
        <span className="text-sm text-amber-600 ml-auto">
          {totalLoad}/{totalCapacity} ({Math.round(loadPercent)}%)
        </span>
      </div>

      <div className="relative overflow-x-auto pb-2">
        <div className="flex gap-2 min-w-max">
          {train.carriages.map((carriage) => (
            <CarriageCard key={carriage.id} carriage={carriage} />
          ))}
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-amber-600 via-amber-700 to-amber-600 rounded-full" />
      </div>

      {shadowTrain.active && (
        <div className="mt-4 pt-3 border-t-2 border-purple-200">
          <div className="flex items-center gap-2 mb-2">
            <Ghost className="w-5 h-5 text-purple-600" />
            <h4 className="text-sm font-bold text-purple-800">影子车厢</h4>
            <span className="text-xs text-purple-500 ml-auto">
              剩余 {shadowTrain.remainingSteps} 步
            </span>
          </div>
          <div className="flex gap-2 min-w-max overflow-x-auto">
            {shadowTrain.carriages.map((sc) => (
              <div
                key={sc.id}
                className="relative flex flex-col items-center p-1.5 rounded-lg bg-gradient-to-b from-purple-50 to-purple-100 shadow border border-purple-200 min-w-[56px]"
              >
                <div className="text-lg">{CANDY_CONFIG[sc.candyType].emoji}</div>
                <div className="text-xs font-bold text-purple-700">{sc.currentLoad}</div>
              </div>
            ))}
          </div>
          {shadowTotal > SHADOW_TRAIN_CONFIG.REPUTATION_PENALTY_THRESHOLD && (
            <div className="mt-2 text-xs text-red-500 flex items-center gap-1">
              ⚠️ 影子货物过多，发车时将扣除信誉！
            </div>
          )}
        </div>
      )}

      {!shadowTrain.active && shadowTotal > 0 && (
        <div className="mt-4 pt-3 border-t-2 border-purple-200">
          <div className="flex items-center gap-2 mb-2">
            <Ghost className="w-5 h-5 text-purple-400" />
            <h4 className="text-sm font-bold text-purple-600">影子车厢（未激活）</h4>
          </div>
          <div className="flex gap-2 min-w-max overflow-x-auto">
            {shadowTrain.carriages.map((sc) => (
              sc.currentLoad > 0 && (
                <div
                  key={sc.id}
                  className="relative flex flex-col items-center p-1.5 rounded-lg bg-gradient-to-b from-gray-50 to-gray-100 shadow border border-gray-200 min-w-[56px] opacity-60"
                >
                  <div className="text-lg">{CANDY_CONFIG[sc.candyType].emoji}</div>
                  <div className="text-xs font-bold text-gray-500">{sc.currentLoad}</div>
                </div>
              )
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 flex gap-2">
        <button
          onClick={activateShadowTrain}
          disabled={!canActivateShadow}
          className={`flex-1 py-2 px-3 rounded-xl font-bold text-sm flex items-center justify-center gap-1 transition-all
            ${canActivateShadow
              ? 'bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white hover:scale-105 active:scale-95 shadow-md'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
        >
          <Ghost className="w-4 h-4" />
          影子班次
        </button>

        <button
          onClick={dispatchTrain}
          disabled={!canDispatch}
          className={`flex-[2] py-2 px-6 rounded-xl font-bold text-white text-base
            transition-all duration-200 transform
            ${canDispatch
              ? 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl'
              : 'bg-gray-300 cursor-not-allowed'
            }`}
        >
          🚂 发车！
        </button>
      </div>

      {shadowTrain.active && (
        <div className="mt-2 text-center">
          <span className="inline-block px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
            👻 影子班次激活中 · 非订单糖果自动复制
          </span>
        </div>
      )}

      {moves <= 0 && gamePhase === 'playing' && (
        <p className="text-center text-red-500 text-sm mt-2 font-medium">
          步数已用完，请发车结束本局
        </p>
      )}
    </div>
  );
}
