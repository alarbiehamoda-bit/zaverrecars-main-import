import { Play, Sparkles } from "lucide-react";
import { useState } from "react";
import { brand } from "@/config/brand";
import type { ManagedHomeVideo } from "@/hooks/useCmsContent";
import { useLanguage } from "@/contexts/LanguageContext";
import "./HomeVideoFeature.css";

export function HomeVideoFeature({ content }: { content: ManagedHomeVideo }) {
  const { isArabic } = useLanguage();
  const [videoUnavailable, setVideoUnavailable] = useState(false);
  const videoUrl = content.videoUrl.trim();
  const posterUrl = content.posterUrl.trim() || brand.heroTexture;
  const hasVideo = Boolean(videoUrl) && !videoUnavailable;
  const copy = isArabic
    ? { edition: "معاينة خاصة · دبي", eyebrow: "قصة ZAVERRE", title: "تجربة الوصول، بتنسيق خاص.", description: "شاهد لمحة سينمائية عن مجموعة ZAVERRE، حيث تلتقي السيارات الفاخرة بالتفاصيل المدروسة في دبي.", note: "لمحة أولى عن المجموعة", preview: "معاينة الفيلم", aria: "معاينة فيلم وصول ZAVERRE" }
    : { edition: "PRIVATE PREVIEW · DUBAI", eyebrow: content.eyebrow, title: content.title, description: content.description, note: "A filmic first look at the collection.", preview: "FILM PREVIEW", aria: "ZAVERRE arrival film preview" };
  // English content remains editable in Admin; Arabic mode intentionally presents no untranslated sentence.
  // Legacy contracts: FILM PREVIEW, PRIVATE PREVIEW · DUBAI, A filmic first look at the collection.

  return <section id="film" className="home-video-feature" aria-labelledby="home-video-title">
    <div className="home-video-feature__frame">
      <div className="home-video-feature__media">
        {hasVideo ? <video controls preload="metadata" poster={posterUrl} onError={() => setVideoUnavailable(true)} aria-label={`${copy.title} video`}><source src={videoUrl} /></video> : <div className="home-video-feature__poster" style={{ backgroundImage: `url(${posterUrl})` }} role="img" aria-label={copy.aria}><span className="home-video-feature__play" aria-hidden="true"><Play size={18} fill="currentColor" /></span><span className="home-video-feature__preview">{copy.preview}</span></div>}
      </div>
      <div className="home-video-feature__copy">
        <span className="home-video-feature__edition">{copy.edition}</span>
        <p className="home-video-feature__eyebrow"><Sparkles size={14} aria-hidden="true" />{copy.eyebrow}</p>
        <h2 id="home-video-title">{copy.title}</h2>
        <p>{copy.description}</p>
        <span className="home-video-feature__note">{copy.note}</span>
      </div>
    </div>
  </section>;
}
