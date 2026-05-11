import { useState, useEffect, useRef } from "react";

export default function OptimizedVideo({
  desktopMp4,
  desktopWebm,
  mobileMp4,
  mobileWebm,
  posterDesktop,
  posterMobile,
  priority = false,
  aspectRatioDesktop = "16/9",
  aspectRatioMobile = "9/16",
  objectFit = "cover",
  objectPosition = "center center",
  style = {},
  className = ""
}) {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  
  const [isMobile, setIsMobile] = useState(false);
  const [inView, setInView] = useState(priority);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);
    const listener = (e) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener("change", listener);
    return () => mediaQuery.removeEventListener("change", listener);
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;
    
    // Intersection observer for lazy loading and pausing out of viewport
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setInView(entry.isIntersecting);
          if (videoRef.current) {
            if (entry.isIntersecting && !prefersReducedMotion) {
              const playPromise = videoRef.current.play();
              if (playPromise !== undefined) {
                playPromise.catch(error => {
                  // Auto-play was prevented or video is not loaded yet
                  console.warn("Video autoplay prevented:", error);
                });
              }
            } else {
              videoRef.current.pause();
            }
          }
        });
      },
      { rootMargin: "200px 0px" } // load slightly before it comes into view
    );

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  const handleLoadedData = () => {
    setIsLoaded(true);
  };

  const poster = isMobile ? (posterMobile || posterDesktop) : posterDesktop;
  const mp4 = isMobile ? (mobileMp4 || desktopMp4) : desktopMp4;
  const webm = isMobile ? (mobileWebm || desktopWebm) : desktopWebm;
  const aspectRatio = isMobile ? aspectRatioMobile : aspectRatioDesktop;

  return (
    <div 
      ref={containerRef}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        aspectRatio: !style.height && !style.position ? aspectRatio : "auto",
        overflow: "hidden",
        ...style
      }}
      className={className}
    >
      {/* Poster / Fallback / Reduced Motion image */}
      <img
        src={poster}
        alt="Video fallback"
        style={{
          width: "100%",
          height: "100%",
          objectFit: objectFit,
          objectPosition: objectPosition,
          display: "block",
          position: "absolute",
          inset: 0,
          zIndex: 1,
          opacity: (!isLoaded || prefersReducedMotion) ? 1 : 0,
          transition: "opacity 0.4s ease-in-out"
        }}
      />
      
      {/* Video */}
      {!prefersReducedMotion && (priority || inView) && (
        <video
          ref={videoRef}
          preload={priority ? "auto" : "metadata"}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          onLoadedData={handleLoadedData}
          style={{
            width: "100%",
            height: "100%",
            objectFit: objectFit,
            objectPosition: objectPosition,
            display: "block",
            position: "absolute",
            inset: 0,
            zIndex: 0
          }}
        >
          {webm && <source src={webm} type="video/webm" />}
          {mp4 && <source src={mp4} type="video/mp4" />}
        </video>
      )}
    </div>
  );
}
