import { useEffect, useRef } from "react";
import "./CursorGlow.css";

export default function CursorGlow() {

    const glowRef = useRef(null);

    useEffect(() => {

        const glow = glowRef.current;

        let mouseX = 0;
        let mouseY = 0;

        let currentX = 0;
        let currentY = 0;

        const handleMouseMove = (e) => {

            mouseX = e.clientX;
            mouseY = e.clientY;

        };

        window.addEventListener("mousemove", handleMouseMove);

        function animate() {

            currentX += (mouseX - currentX) * 0.08;
            currentY += (mouseY - currentY) * 0.08;

            glow.style.transform = `translate(${currentX}px, ${currentY}px)`;

            requestAnimationFrame(animate);

        }

        animate();

        return () => {
            window.removeEventListener("mousemove", handleMouseMove);
        };

    }, []);

    return <div className="cursor-glow" ref={glowRef}></div>;

}