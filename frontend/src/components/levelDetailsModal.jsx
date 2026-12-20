import { Modal } from "react-bootstrap";
import { isLevelUnlocked } from "../utils/typingProgress";

const TIERS = [
    { name: "Beginner", icon: "🟢", levels: ["level1", "level2"] },
    { name: "Intermediate", icon: "🟡", levels: ["level3", "level4", "level5"] },
    { name: "Pro", icon: "🔴", levels: ["level6", "level7"] },
];

export const LevelDetailsModal = ({ show, onClose, levels, progressData, onSelectLevel, currentLevelKey }) => {
    return (
        <Modal show={show} onHide={onClose} centered>
            <Modal.Header closeButton>
                <Modal.Title>Levels</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                {TIERS.map((tier) => (
                    <div key={tier.name} className="mb-3">
                        <div style={styles.tierTitle}>{tier.icon} {tier.name}</div>
                        <div style={styles.levelList}>
                            {tier.levels.map((levelKey) => {
                                const unlocked = isLevelUnlocked(progressData, levelKey);
                                const progress = progressData[levelKey]?.progress ?? 0;
                                const isCurrent = levelKey === currentLevelKey;
                                return (
                                    <div
                                        key={levelKey}
                                        onClick={() => unlocked && onSelectLevel(levelKey)}
                                        style={{
                                            ...styles.levelRow,
                                            opacity: unlocked ? 1 : 0.4,
                                            cursor: unlocked ? "pointer" : "not-allowed",
                                            fontWeight: isCurrent ? 800 : 500,
                                        }}
                                    >
                                        <span>{levels[levelKey].label}</span>
                                        <span>{unlocked ? `${progress}%` : "🔒"}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </Modal.Body>
        </Modal>
    );
};

const styles = {
    tierTitle: { fontWeight: 700, marginBottom: "0.5rem" },
    levelList: { display: "flex", flexDirection: "column", gap: "0.4rem", paddingLeft: "1rem" },
    levelRow: {
        display: "flex",
        justifyContent: "space-between",
        padding: "0.4rem 0.8rem",
        borderRadius: "0.4rem",
        backgroundColor: "rgba(29,110,242,0.08)",
    },
};