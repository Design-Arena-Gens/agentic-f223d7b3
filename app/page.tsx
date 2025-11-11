"use client";

import { useEffect, useMemo, useState } from "react";
import { scenes } from "@/lib/story";

const ambientProfiles: Record<string, { type: OscillatorType; detune: number; gain: number }> = {
  sunset: { type: "sine", detune: -400, gain: 0.08 },
  restless: { type: "triangle", detune: 200, gain: 0.05 },
  garden: { type: "sawtooth", detune: -200, gain: 0.04 }
};

export default function Page() {
  const [activeScene, setActiveScene] = useState(scenes[0]);
  const [isAudioReady, setIsAudioReady] = useState(false);

  useEffect(() => {
    const handler = () => setIsAudioReady(true);
    window.addEventListener("click", handler, { once: true });
    return () => window.removeEventListener("click", handler);
  }, []);

  const gradients = useMemo<Record<string, string>>(
    () => ({
      sunset: "from-[#CB4C5C]/90 via-[#8C2343]/80 to-[#441536]/90",
      restless: "from-[#441536]/95 via-[#1F1B2E]/90 to-[#0B0A14]/95",
      garden: "from-[#14352F]/90 via-[#1A2637]/80 to-[#441536]/90"
    }),
    []
  );

  return (
    <main className="relative overflow-hidden">
      <div className={`absolute inset-0 transition-all duration-[1600ms] bg-gradient-to-br ${gradients[activeScene.id]}`} />
      <div className="relative z-10 px-6 py-16 sm:px-12 lg:px-24">
        <header className="max-w-3xl">
          <p className="uppercase tracking-[0.6em] text-xs text-dusk-200/80">भानगढ़ की कथा</p>
          <h1 className="mt-4 text-4xl sm:text-5xl lg:text-6xl leading-tight text-dusk-50">
            रत्नावली की संध्या
          </h1>
          <p className="mt-6 text-base sm:text-lg text-slate-100/80">
            समय के एक क्षण में कैद यह शाम आपको राजमहल के उन कक्षों में ले चलती है जहाँ धड़कनों की आवाज़ दीवारों से टकराती है। प्रत्येक दृश्य को चुनें और कथा को साँस लेते महसूस करें।
          </p>
        </header>

        <section className="mt-12 grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-start">
          <article className="backdrop-blur-sm bg-slate-950/40 border border-white/10 rounded-3xl p-8 shadow-2xl shadow-black/40">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold text-dusk-100">{activeScene.title}</h2>
                <p className="mt-2 text-sm uppercase tracking-[0.3em] text-dusk-200/60">
                  {activeScene.ambient}
                </p>
              </div>
              <span className="text-xs text-slate-200/70">कथा अध्याय</span>
            </div>

            <p className="mt-6 text-lg leading-relaxed text-slate-100/90">{activeScene.excerpt}</p>

            <div className="mt-6 space-y-4 text-base text-slate-200/90 leading-8">
              {activeScene.narrative.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <footer className="mt-10 flex items-center justify-between border-t border-white/10 pt-6">
              <p className="text-sm text-slate-300/70">सुनने के लिए पृष्ठ पर क्लिक करें।</p>
              <AmbientPlayer ambientKey={activeScene.id} isReady={isAudioReady} />
            </footer>
          </article>

          <aside className="space-y-4">
            {scenes.map((scene) => (
              <button
                key={scene.id}
                type="button"
                onClick={() => setActiveScene(scene)}
                className={`w-full text-left rounded-2xl border transition-all duration-500 px-6 py-5 backdrop-blur-sm hover:border-dusk-200/70 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-dusk-200/70 ${
                  activeScene.id === scene.id
                    ? "border-dusk-300/70 bg-white/10 shadow-lg shadow-black/30"
                    : "border-white/10 bg-white/5"
                }`}
              >
                <p className="text-xs uppercase tracking-[0.4em] text-slate-200/70">अध्याय</p>
                <h3 className="mt-2 text-xl font-semibold text-dusk-100">{scene.title}</h3>
                <p className="mt-2 text-sm text-slate-200/80">{scene.excerpt}</p>
              </button>
            ))}
          </aside>
        </section>

        <section className="mt-16 grid gap-10 lg:grid-cols-3">
          <LoreCard
            title="भानगढ़ का शाप"
            content="राजमहल की दीवारों पर उत्कीर्ण हर कथा शाप और प्रेम के बीच झूलती है। कहा जाता है कि एक तांत्रिक के श्राप के कारण यह नगर वीरान हुआ।"
          />
          <LoreCard
            title="रत्नावली का अंतर्द्वंद"
            content="एक ओर पिता का आदेश, दूसरी ओर आत्मा का आह्वान। राजकुमारी की हर सांस तय नहीं, बल्कि तलाश में भटकती है।"
          />
          <LoreCard
            title="सिंधु की खोज"
            content="सिंधु ज्ञान और शक्ति के बीच की रेखा को समझने निकला है, पर उसे अशांत करती है वह आँखें जो महल की खिड़की से उसे देख रही हैं।"
          />
        </section>
      </div>

      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent" />
    </main>
  );
}

function AmbientPlayer({ ambientKey, isReady }: { ambientKey: string; isReady: boolean }) {
  const [context, setContext] = useState<AudioContext | null>(null);
  const [oscillator, setOscillator] = useState<OscillatorNode | null>(null);
  const [gainNode, setGainNode] = useState<GainNode | null>(null);

  useEffect(() => {
    if (!isReady) return;

    const newContext = new AudioContext();
    const profile = ambientProfiles[ambientKey];
    const osc = newContext.createOscillator();
    const gain = newContext.createGain();

    osc.type = profile.type;
    osc.detune.value = profile.detune;
    gain.gain.value = profile.gain;

    osc.connect(gain);
    gain.connect(newContext.destination);
    osc.start();

    setContext((previous) => {
      previous?.close().catch(() => undefined);
      return newContext;
    });
    setOscillator(osc);
    setGainNode(gain);

    return () => {
      osc.stop();
      newContext.close().catch(() => undefined);
    };
  }, [ambientKey, isReady]);

  useEffect(() => {
    if (!isReady) {
      oscillator?.stop();
      context?.close().catch(() => undefined);
      setOscillator(null);
      setContext(null);
      setGainNode(null);
    }
  }, [isReady, context, oscillator]);

  useEffect(() => {
    if (!gainNode) return;
    const profile = ambientProfiles[ambientKey];
    gainNode.gain.linearRampToValueAtTime(profile.gain, (context ?? gainNode.context).currentTime + 0.8);
  }, [ambientKey, context, gainNode]);

  return (
    <span className="text-xs text-slate-200/70 flex items-center gap-2">
      <span className="h-2 w-2 rounded-full bg-dusk-300 animate-pulse" />
      परिवेश ध्वनि
    </span>
  );
}

function LoreCard({ title, content }: { title: string; content: string }) {
  return (
    <article className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm transition hover:border-dusk-200/60 hover:bg-white/10">
      <h4 className="text-lg font-semibold text-dusk-100">{title}</h4>
      <p className="mt-3 text-sm text-slate-200/80 leading-7">{content}</p>
    </article>
  );
}
