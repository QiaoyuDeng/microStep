import React, { useState, useEffect, useCallback } from 'react';
import { Sparkles, Play, CheckCircle, ArrowLeft, Coins, Heart, Zap, Swords, Layout, Shield, Home, ShoppingBag, Info, Monitor, Coffee, Book, Loader2, ShoppingCart } from 'lucide-react';

// 将通用的像素风组件移出 App 组件外部，防止每次渲染时重新定义导致子组件失去焦点
const PixelBox = ({ children, className = "", title = "" }) => (
  <div className={`relative border-4 border-black bg-white p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] ${className}`}>
    {title && (
      <div className="absolute -top-4 left-6 bg-black text-white px-3 py-1 text-xs uppercase tracking-widest font-bold z-10 border-2 border-white">
        {title}
      </div>
    )}
    {children}
  </div>
);

const HPBar = ({ label, value, color, icon: Icon }) => (
  <div className="flex flex-col gap-2 w-full">
    <div className="flex justify-between items-center text-xs font-bold uppercase">
      <div className="flex items-center gap-2">
        {Icon && <Icon size={14} />}
        <span>{label}</span>
      </div>
      <span>{value}/100</span>
    </div>
    <div className="h-6 border-4 border-black bg-gray-200 p-1 w-full relative">
      <div className={`h-full transition-all duration-500 ${color}`} style={{ width: `${value}%` }} />
    </div>
  </div>
);

const App = () => {
  const [gameState, setGameState] = useState('menu'); // menu, breakdown, focus, result, shop, pet
  const [task, setTask] = useState('');
  const [steps, setSteps] = useState([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [exp, setExp] = useState(40);
  const [gold, setGold] = useState(150);
  const [energy, setEnergy] = useState(85);
  const [selectedItem, setSelectedItem] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [purchaseMessage, setPurchaseMessage] = useState("");

  // API 配置
  const apiKey = " "; 
  const model = "gemini-2.5-flash-preview-09-2025";

  // AI 拆解逻辑
  const fetchAIDeconstruction = async (userTask, retries = 3, delay = 800) => {
    try {
      const response = await fetch("/api/deconstruct", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userTask }),
      });
  
      // 把服务端返回的错误信息也带出来，方便你定位
      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(errBody?.error || `API 请求失败: ${response.status}`);
      }
  
      const result = await response.json();
  
      // 服务端返回的是 Gemini 的原始响应结构
      const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error("AI 返回为空或格式异常");
  
      const parsed = JSON.parse(text);
      const steps = parsed?.steps;
  
      if (!Array.isArray(steps) || steps.length === 0) {
        throw new Error("AI 拆解结果格式不正确（steps 为空）");
      }
  
      return steps;
    } catch (err) {
      if (retries > 0) {
        await new Promise((res) => setTimeout(res, delay));
        return fetchAIDeconstruction(userTask, retries - 1, delay * 2);
      }
      throw err;
    }
  };
  

  const handleAIDeconstruct = async () => {
    if (!task || !task.trim()) return;
    setIsLoading(true);
    setError("");
    try {
      const resultSteps = await fetchAIDeconstruction(task.trim());
      setSteps(resultSteps);
      setGameState('breakdown');
    } catch (err) {
      setError("AI 能量暂时耗尽，请稍后再试。");
    } finally {
      setIsLoading(false);
    }
  };

  const shopItems = [
    { id: 1, name: "超级薄荷", price: 50, icon: "🌿", desc: "清凉提神，使下个任务的金币收益翻倍。", type: "消耗品" },
    { id: 2, name: "专注护盾", price: 80, icon: "🛡️", desc: "抵消一次中断任务的惩罚，保护精灵状态。", type: "道具" },
    { id: 3, name: "复古墨镜", price: 120, icon: "🕶️", desc: "让你的精灵看起来超酷，并略微提升经验获取。", type: "装扮" },
    { id: 4, name: "清醒药水", price: 60, icon: "🧪", desc: "让 AI 拆解得更加细致，逻辑更清晰。", type: "消耗品" },
    { id: 5, name: "神秘盲盒", price: 100, icon: "🎁", desc: "随机获得稀有宝物或大量的经验值。", type: "随机" },
    { id: 6, name: "Lo-fi 磁带", price: 200, icon: "📼", desc: "解锁新的背景音乐，营造极致专注氛围。", type: "收藏" },
  ];

  const handlePurchase = () => {
    if (!selectedItem || gold < selectedItem.price) return;
    setGold(prev => prev - selectedItem.price);
    setPurchaseMessage(`成功购入 ${selectedItem.name}！`);
    setTimeout(() => setPurchaseMessage(""), 2000);
  };

  return (
    <div className="min-h-screen bg-[#638ad9] font-mono text-slate-900 overflow-x-hidden">
      {/* 顶部导航栏 */}
      <nav className="bg-black text-[#00ff00] p-4 flex justify-between items-center sticky top-0 z-50 shadow-[0px_4px_0px_0px_rgba(0,0,0,0.5)] border-b-4 border-[#00ff00]/20">
        <div className="flex items-center gap-6">
          <div className="text-xl font-black italic tracking-tighter flex items-center gap-2">
            <span className="animate-pulse">👾</span> 微动力 PRO
          </div>
          <div className="hidden md:flex gap-4 text-[10px] font-bold">
            <button onClick={() => setGameState('menu')} className={`hover:underline ${gameState === 'menu' ? 'underline' : ''}`}>任务实验室</button>
            <button onClick={() => setGameState('pet')} className={`hover:underline ${gameState === 'pet' ? 'underline' : ''}`}>精灵中心</button>
            <button onClick={() => setGameState('shop')} className={`hover:underline ${gameState === 'shop' ? 'underline' : ''}`}>补给站</button>
          </div>
        </div>
        <div className="flex gap-6 items-center">
          <div className="flex items-center gap-2 bg-[#00ff00]/10 px-3 py-1 border border-[#00ff00]/30">
            <Coins size={14} />
            <span className="font-bold text-sm">{gold}G</span>
          </div>
        </div>
      </nav>

      {/* 主内容区域 */}
      <main className="max-w-6xl mx-auto p-6 md:p-12 min-h-[calc(100vh-64px)] flex flex-col items-center">
        <div className="w-full bg-[#92a1b9] border-8 border-black p-8 md:p-12 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden min-h-[600px]">
          
          <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
             <Monitor size={200} />
          </div>

          {/* 核心修复点：确保输入框所在的父级容器在状态改变时不会被意外销毁 */}
          {gameState === 'menu' && (
            <div className="grid md:grid-cols-2 gap-12 animate-in fade-in slide-in-from-bottom-4 duration-500 items-center h-full">
              <div className="space-y-6">
                <div className="space-y-2">
                  <h1 className="text-5xl font-black text-black tracking-tighter uppercase leading-none drop-shadow-md">
                    摧毁你的<br/>拖延症
                  </h1>
                  <p className="text-lg font-bold text-slate-700 uppercase">用微小的胜利，养育强大的意志力精灵。</p>
                </div>
                
                <div className="flex items-center gap-4 py-4">
                  <div className="text-7xl animate-bounce">👾</div>
                  <div className="bg-white border-4 border-black p-3 relative shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                    <p className="text-xs font-bold">“主人，今天我们要去挑战哪个大魔王？”</p>
                    <div className="absolute top-1/2 -left-3 w-4 h-4 bg-white border-l-4 border-b-4 border-black rotate-45 -translate-y-1/2"></div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <PixelBox title="任务输入区域">
                  {/* 使用 key 确保在状态切换回 menu 时输入框被正确重用或识别 */}
                  <textarea 
                    key="task-input-textarea"
                    className="w-full h-48 bg-transparent outline-none text-lg font-bold resize-none placeholder:text-slate-400"
                    placeholder="请输入那个让你头疼的任务..."
                    value={task}
                    onChange={(e) => setTask(e.target.value)}
                    disabled={isLoading}
                    autoFocus
                  />
                  <div className="text-right text-xs font-bold text-slate-400 mt-2">
                    {task.length}/500 字符限制
                  </div>
                </PixelBox>

                {error && <div className="text-sm text-red-600 font-bold bg-white border-4 border-black p-3">{error}</div>}

                <button 
                  onClick={handleAIDeconstruct}
                  disabled={!task.trim() || isLoading}
                  className={`w-full py-6 border-4 border-black font-black text-xl uppercase tracking-widest transition-all flex items-center justify-center gap-4 ${
                    task.trim() && !isLoading 
                      ? 'bg-[#ffcc00] hover:translate-y-[-4px] hover:shadow-[0px_8px_0px_0px_rgba(0,0,0,1)] active:translate-y-[2px] active:shadow-none shadow-[0px_4px_0px_0px_rgba(0,0,0,1)]' 
                      : 'bg-gray-400 opacity-50 cursor-not-allowed shadow-none'
                  }`}
                >
                  {isLoading ? <Loader2 className="animate-spin" size={24} /> : <Swords size={24} />}
                  {isLoading ? "AI 暴力拆解中..." : "启动 AI 暴力拆解"}
                </button>
              </div>
            </div>
          )}

          {/* ... 其他 gameState (breakdown, focus, pet, shop, result) 的代码保持不变 ... */}
          {gameState === 'breakdown' && (
            <div className="max-w-3xl mx-auto space-y-8 animate-in slide-in-from-right-10 duration-500">
              <div className="flex items-center justify-between border-b-4 border-black pb-4">
                <div className="flex items-center gap-4">
                  <button onClick={() => {setGameState('menu'); setSteps([]);}} className="p-2 hover:bg-black/10 border-2 border-black bg-white"><ArrowLeft size={20}/></button>
                  <h2 className="text-2xl font-black uppercase">战术分析报告</h2>
                </div>
                <span className="text-xs font-bold uppercase bg-black text-white px-3 py-1">AI 扫描成功</span>
              </div>
              <div className="grid gap-4">
                {steps.map((step, i) => (
                  <div key={i} className="group flex gap-6 items-center bg-white border-4 border-black p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-2 transition-transform">
                    <div className="bg-black text-white w-12 h-12 flex items-center justify-center text-xl font-black shrink-0 border-2 border-white">{i + 1}</div>
                    <span className="text-lg font-bold text-slate-800">{step}</span>
                  </div>
                ))}
              </div>
              <div className="pt-4 flex gap-4">
                <button onClick={() => setGameState('focus')} className="flex-1 py-6 bg-[#00ff00] border-4 border-black font-black text-xl uppercase hover:bg-[#00dd00] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-y-2 transition-all">确认方案：进入专注模式</button>
                <button onClick={() => setGameState('menu')} className="px-8 py-6 bg-white border-4 border-black font-bold uppercase hover:bg-gray-100">重新输入</button>
              </div>
            </div>
          )}

          {gameState === 'focus' && (
            <div className="h-full flex flex-col items-center justify-center space-y-12 animate-in zoom-in-95 duration-500 max-w-4xl mx-auto">
              <div className="flex w-full items-start gap-12">
                <div className="flex-1 space-y-8">
                  <div className="bg-black text-white px-4 py-1 inline-block text-xs font-bold uppercase">当前任务进度: {currentStepIndex + 1} / {steps.length}</div>
                  <h3 className="text-4xl font-black leading-tight border-l-8 border-black pl-6 py-2">{steps[currentStepIndex]}</h3>
                </div>
                <div className="relative shrink-0 hidden md:block">
                  <div className="w-64 h-64 bg-white/30 border-8 border-dashed border-black flex items-center justify-center rounded-lg">
                    <div className="text-[120px] animate-bounce">👾</div>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => {
                  if (currentStepIndex < steps.length - 1) {
                    setCurrentStepIndex(prev => prev + 1);
                    setGold(g => g + 20);
                    setExp(e => Math.min(100, e + 5));
                  } else {
                    setGameState('result');
                  }
                }}
                className="w-full py-8 bg-[#ff3e3e] text-white border-4 border-black font-black text-3xl uppercase shadow-[0px_10px_0px_0px_rgba(150,0,0,1)] hover:translate-y-[4px] active:translate-y-[10px] active:shadow-none transition-all"
              >
                斩杀此步骤! (+20G)
              </button>
            </div>
          )}

          {gameState === 'pet' && (
            <div className="grid md:grid-cols-2 gap-12 animate-in fade-in duration-500">
              <div className="space-y-6">
                <div className="flex justify-between items-center border-b-4 border-black pb-2">
                  <h2 className="text-2xl font-black uppercase flex items-center gap-2"><Heart className="text-red-500" /> 精灵中心</h2>
                </div>
                <div className="aspect-square border-8 border-black bg-[#d9ad7c] relative flex items-center justify-center overflow-hidden shadow-[inset_0px_0px_60px_rgba(0,0,0,0.3)] group">
                   <div className="relative z-10 flex flex-col items-center">
                      <div className="text-[120px] animate-bounce">👾</div>
                      <div className="bg-white border-4 border-black px-6 py-2 text-sm font-black uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] -mt-4">
                         {energy > 30 ? "能量充足！" : "我快饿扁了..."}
                      </div>
                   </div>
                </div>
              </div>
              <div className="space-y-8 flex flex-col justify-center">
                <PixelBox title="咕叽的属性状态">
                  <div className="space-y-6 py-4">
                    <HPBar label="意志力经验值 (EXP)" value={exp} color="bg-blue-500 shadow-[inset_-4px_0px_0px_rgba(0,0,0,0.2)]" icon={Zap} />
                    <HPBar label="精力活跃度 (ENERGY)" value={energy} color="bg-green-500 shadow-[inset_-4px_0px_0px_rgba(0,0,0,0.2)]" icon={Heart} />
                  </div>
                </PixelBox>
                <button onClick={() => setGameState('menu')} className="w-full py-4 border-4 border-black font-black uppercase hover:bg-white transition-colors">返回实验室</button>
              </div>
            </div>
          )}

          {gameState === 'shop' && (
            <div className="grid md:grid-cols-3 gap-8 animate-in fade-in duration-500">
              <div className="md:col-span-2 space-y-6">
                <div className="flex justify-between items-center border-b-4 border-black pb-2">
                  <h2 className="text-2xl font-black uppercase flex items-center gap-2"><ShoppingBag className="text-amber-600" /> 精灵补给站</h2>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {shopItems.map((item) => (
                    <div key={item.id} onClick={() => setSelectedItem(item)} className={`p-4 border-4 border-black cursor-pointer transition-all flex flex-col items-center justify-center ${selectedItem?.id === item.id ? 'bg-[#ffcc00] -translate-y-2' : 'bg-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]'}`}>
                      <div className="text-5xl mb-3">{item.icon}</div>
                      <div className="font-black text-xs text-center uppercase">{item.name}</div>
                      <div className="flex items-center gap-1 font-black text-sm mt-2 text-amber-600"><Coins size={12} /> {item.price}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-6">
                <PixelBox className="h-full flex flex-col" title="物品详细检视">
                  {selectedItem ? (
                    <div className="space-y-6 flex flex-col flex-1 py-4">
                      <div className="text-center">
                        <div className="text-8xl mb-4 bg-gray-50 border-4 border-black py-8 inline-block w-full">{selectedItem.icon}</div>
                        <h4 className="text-xl font-black uppercase">{selectedItem.name}</h4>
                      </div>
                      <p className="text-sm text-slate-600 font-bold flex-1">{selectedItem.desc}</p>
                      <button onClick={handlePurchase} disabled={gold < selectedItem.price} className={`w-full py-4 border-4 border-black font-black uppercase text-lg ${gold >= selectedItem.price ? 'bg-[#00ff00]' : 'bg-gray-300 opacity-60'}`}>购买</button>
                    </div>
                  ) : <div className="text-center py-20 opacity-30 font-bold">请选择物品</div>}
                </PixelBox>
              </div>
            </div>
          )}

          {gameState === 'result' && (
            <div className="h-full flex flex-col items-center justify-center space-y-8 animate-in fade-in duration-700 text-center max-w-2xl mx-auto">
              <h2 className="text-5xl font-black uppercase tracking-tighter mt-4">你彻底粉碎了拖延！</h2>
              <button onClick={() => { setGameState('menu'); setTask(''); setSteps([]); setCurrentStepIndex(0); }} className="px-12 py-6 bg-black text-white border-4 border-black font-black text-2xl uppercase shadow-[8px_8px_0px_0px_rgba(255,204,0,1)]">返回实验室</button>
            </div>
          )}

        </div>

        <footer className="w-full mt-12 py-6 flex flex-col md:flex-row justify-between items-center text-[10px] font-bold text-slate-600 border-t-4 border-black/10 gap-4">
           <div className="flex items-center gap-4">
              <span className="bg-black text-white px-2 py-1 uppercase">v2.1 修复版</span>
              <span>© 2024 微动力实验室</span>
           </div>
        </footer>
      </main>
    </div>
  );
};

export default App;