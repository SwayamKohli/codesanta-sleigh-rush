import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTeamProgress } from '../hooks/useTeamProgress';
import { getStoredTeam } from '../services/auth';
import { supabase } from '../services/supabase';
import { Gift, Sparkles, Lock, CheckCircle, Star } from 'lucide-react';

import { useEventTimer } from '../hooks/useEventTimer';

const stages = [
    // Added maxIndex for use in calculation
    { id: 'candyhouse', name: 'Candyhouse Cottage', icon: '🍬', maxIndex: 3, position: { top: '65%', left: '15%' } },
    { id: 'snowflake', name: 'Snowflake Workshop', icon: '❄️', maxIndex: 3, position: { top: '45%', left: '35%' } },
    { id: 'barn', name: 'Reindeer Training Barn', icon: '🦌', maxIndex: 3, position: { top: '30%', left: '60%' } },
    { id: 'hq', name: "Santa's Headquarters", icon: '🎅', maxIndex: 1, position: { top: '20%', left: '80%' } },
    // Bonus stage is typically handled separately in UI logic
];

const MapPage: React.FC = () => {
    const { team, loading, error, refetch } = useTeamProgress();
    const navigate = useNavigate();

    const { timeLeft, isEventLive } = useEventTimer();

    const [giftCode, setGiftCode] = useState('');
    const [redeeming, setRedeeming] = useState(false);
    const [redeemFeedback, setRedeemFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
    const [showBonus, setShowBonus] = useState(false);

    // Bonus visibility
    useEffect(() => {
        if (team && team.unlocked_bonus && !team.solved_bonus) {
            setShowBonus(true);
        }
    }, [team]);

    // Gift code redemption
    const handleRedeem = async () => {
        const teamData = getStoredTeam();
        if (!teamData || !giftCode.trim()) {
            setRedeemFeedback({ type: 'error', message: 'No team or code provided' });
            return;
        }

        setRedeeming(true);
        setRedeemFeedback(null);

        try {
            const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/redeem-gift-code`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`
                },
                body: JSON.stringify({
                    teamId: teamData.id,
                    code: giftCode.trim()
                })
            });

            const result = await response.json();

            if (response.ok && result.success) {
                setRedeemFeedback({ type: 'success', message: `+${result.points} bonus points! 🎉` });
                setGiftCode('');
                if (refetch) await refetch();
            } else {
                setRedeemFeedback({ type: 'error', message: result.error || 'Invalid gift code' });
            }
        } catch (err) {
            console.error('Redeem error:', err);
            setRedeemFeedback({ type: 'error', message: 'Network error. Try again.' });
        } finally {
            setRedeeming(false);
        }
    };

    // Loading & Error states
    if (loading)
        return (
            <div className="map-wrapper">
                <div className="loading-spinner"></div>
                <p style={{ textAlign: 'center', paddingTop: '2rem' }}>Loading Santa's Workshop...</p>
            </div>
        );

    if (error || !team)
        return (
            <div className="map-wrapper">
                <div className="card" style={{ textAlign: 'center', margin: '2rem auto', maxWidth: '500px' }}>
                    <h2>Oops! 🎅</h2>
                    <p style={{ margin: '1rem 0' }}>{error || 'Team data unavailable'}</p>
                    <button onClick={() => (window.location.href = '/login')} className="btn-primary">
                        Rejoin Workshop
                    </button>
                </div>
            </div>
        );

    // Determine visual state
    const getStageState = (stageId: string) => {
        if (stageId === team.current_stage) return 'active';
        const currentIndex = stages.findIndex((s) => s.id === team.current_stage);
        const stageIndex = stages.findIndex((s) => s.id === stageId);
        if (stageIndex < currentIndex) return 'completed';
        if (stageId === 'hq' && team.current_stage === 'barn') return 'unlocked';
        return 'locked';
    };

    // Navigate to problem
    const handleStageClick = async (stageId: string) => {
        const state = getStageState(stageId);
        if (state === 'active' || state === 'unlocked') {

            // --- FIX: Determine next unsolved problem in this stage ---
            const stageConfig = stages.find(s => s.id === stageId);
            if (!stageConfig) return;

            // 1. Fetch all problem IDs for the current stage
            const { data: problemIds, error: idErr } = await supabase
                .from('santa_problem_meta')
                .select('id')
                .eq('stage_id', stageId)
                .neq('index', 0);

            if (idErr || !problemIds) {
                console.error('Problem ID fetch error:', idErr);
                return;
            }

            const stageProblemIds = problemIds.map(p => p.id);

            // 2. Count the number of correct attempts for problems in this stage
            const { data: correctAttempts, error: attErr } = await supabase
                .from('santa_attempts')
                .select('problem_id')
                .eq('team_id', team.id)
                .eq('is_correct', true)
                .in('problem_id', stageProblemIds);

            if (attErr) {
                console.error('Attempts fetch error:', attErr);
                return;
            }

            const solvedCount = correctAttempts?.length || 0;
            // The next problem is solved_count + 1, capped at the max index for the stage
            const nextProblemIndex = Math.min(solvedCount + 1, stageConfig.maxIndex);

            // Navigate to the next unsolved problem
            navigate(`/problem/${stageId}/${nextProblemIndex}`);
        }
    };

    return (
        <div className="map-wrapper">
            {/* Animated Snow (REMOVED JS VERSION) */}
            {/* The pure CSS snow overlay needs to be implemented separately in CSS/Global styles */}

            {/* Narrative Characters - Santa (top-left) & Grinch (bottom-right) */}
            <div className="map-characters">
                {/* Santa - Hope */}
                <img
                    src="/Santa-removebg-preview.png"
                    alt="Santa's Workshop"
                    className="character santa-character"
                />
                {/* Grinch - Lurking */}
                <img
                    src="/GrinchHD.png"
                    alt="The Grinch watching"
                    className="character grinch-character"
                />
            </div>

            {/* Header */}
            <div className="map-header">
                <h1 className="map-main-title">
                    <span className="title-icon">🛷</span>
                    CodeSanta's Sleigh Rush
                    <span className="title-icon">🎄</span>
                </h1>
                <p className="map-main-subtitle">
                    Journey through the North Pole and fix the Grinch's mischief!
                </p>
                {/* ✅ Insert Timer JSX below subtitle */}
                {isEventLive && timeLeft !== null && (
                    <div className="event-timer">
                        ⏱️ {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
                    </div>
                )}
            </div>

            {/* Gift Code Panel */}
            <div className="gift-panel">
                <div className="gift-panel-inner">
                    <Gift className="gift-icon" size={24} />
                    <input
                        type="text"
                        value={giftCode}
                        onChange={(e) => setGiftCode(e.target.value.toUpperCase().slice(0, 10))}
                        placeholder="ENTER GIFT CODE"
                        className="gift-input"
                        disabled={redeeming}
                    />
                    <button onClick={handleRedeem} disabled={redeeming || !giftCode} className="gift-button">
                        {redeeming ? 'Redeeming...' : 'Redeem'}
                    </button>
                </div>
                {redeemFeedback && (
                    <div className={`gift-message ${redeemFeedback.type}`}>{redeemFeedback.message}</div>
                )}
            </div>

            {/* Map Landscape */}
            <div className="map-landscape">
                {/* Hills */}
                <div className="hill hill-1"></div>
                <div className="hill hill-2"></div>
                <div className="hill hill-3"></div>

                {/* Trees */}
                <div className="tree tree-1">🌲</div>
                <div className="tree tree-2">🎄</div>
                <div className="tree tree-3">🌲</div>
                <div className="tree tree-4">🎄</div>
                <div className="tree tree-5">🌲</div>

                {/* Path - Sleigh Tracks */}
                <svg className="path-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <path
                        d="M 15 65 Q 25 55, 35 45 T 60 30 T 80 20"
                        fill="none"
                        stroke="rgba(255, 255, 255, 0.4)"
                        strokeWidth="0.8"
                        strokeDasharray="4,3"
                    />
                    <path
                        d="M 15 66 Q 25 56, 35 46 T 60 31 T 80 21"
                        fill="none"
                        stroke="rgba(255, 255, 255, 0.25)"
                        strokeWidth="0.6"
                        strokeDasharray="4,3"
                    />
                </svg>

                {/* Stage Buildings */}
                {stages.map((stage, _) => {
                    const state = getStageState(stage.id);
                    return (
                        <div
                            key={stage.id}
                            className={`stage-building stage-${state}`}
                            style={stage.position}
                            onClick={() => handleStageClick(stage.id)}
                        >
                            {/* House */}
                            <div className="house">
                                <div className="roof">
                                    <div className="chimney"></div>
                                    <div className="snow-cap"></div>
                                </div>
                                <div className="house-body">
                                    <div className="window window-left"></div>
                                    <div className="door">
                                        <div className="door-icon">{stage.icon}</div>
                                    </div>
                                    <div className="window window-right"></div>
                                </div>
                                <div className="house-base"></div>
                            </div>

                            {/* Status Badge */}
                            <div className="stage-badge">
                                {state === 'completed' && <CheckCircle size={16} className="badge-icon" />}
                                {state === 'locked' && <Lock size={16} className="badge-icon" />}
                                {state === 'active' && <Sparkles size={16} className="badge-icon" />}
                                {state === 'unlocked' && <Star size={16} className="badge-icon" />}
                            </div>

                            {/* Label */}
                            <div className="stage-label">{stage.name}</div>

                            {/* Glow */}
                            {(state === 'active' || state === 'unlocked') && <div className="stage-glow"></div>}

                            {/* Star for completed */}
                            {state === 'completed' && <div className="completed-star">⭐</div>}
                        </div>
                    );
                })}
            </div>

            {/* Bonus Button */}
            {showBonus && (
                <div className="bonus-container">
                    <button onClick={() => navigate('/problem/bonus/1')} className="bonus-button">
                        <span className="bonus-icon">🦌</span>
                        <span>Secret Bonus: Reindeer Rescue!</span>
                        <span className="bonus-sparkle">✨</span>
                    </button>
                </div>
            )}

            <style>{`
                /* ✅ Add Timer CSS */
                .event-timer {
                    background: rgba(0,0,0,0.7);
                    color: #ffd700;
                    padding: 0.3rem 0.7rem;
                    border-radius: 20px;
                    font-weight: bold;
                    font-size: 0.9rem;
                    margin-top: 0.5rem;
                    /* Center the timer within the header */
                    margin-left: auto;
                    margin-right: auto;
                    width: fit-content;
                }
                
                .map-wrapper {
                    min-height: 100vh;
                    background: linear-gradient(180deg, #0a1628 0%, #1a2f4a 50%, #2d4a6e 100%);
                    position: relative;
                    overflow: hidden;
                    padding: 1.5rem;
                }

                /* Snow Animation (REMOVED JS-BASED SNOW STYLES) */
                /* .snow-overlay, .snowflake, and @keyframes fall were removed here */

                /* Narrative Characters */
                .map-characters {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    pointer-events: none;
                    z-index: 2;
                }

                .character {
                    position: absolute;
                    opacity: 0.85;
                }

                .santa-character {
                    top: 20px;
                    left: 20px;
                    height: 80px;
                    width: auto;
                    filter: drop-shadow(0 4px 12px rgba(255, 215, 0, 0.6));
                    animation: santaGlow 3s ease-in-out infinite;
                }

                .grinch-character {
                    bottom: 20px;
                    right: 20px;
                    height: 70px;
                    width: auto;
                    opacity: 0.7;
                    filter: blur(1px) grayscale(30%) drop-shadow(0 2px 8px rgba(0, 0, 0, 0.5));
                    animation: grinchLurk 4s ease-in-out infinite;
                }

                @keyframes santaGlow {
                    0%, 100% { filter: drop-shadow(0 4px 12px rgba(255, 215, 0, 0.6)); }
                    50% { filter: drop-shadow(0 4px 20px rgba(255, 215, 0, 0.9)); }
                }

                @keyframes grinchLurk {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(1.03) rotate(0.5deg); }
                }

                /* Header */
                .map-header {
                    text-align: center;
                    position: relative;
                    z-index: 10;
                    margin-bottom: 2rem;
                    /* Ensure flex context for the timer */
                    display: flex;
                    flex-direction: column;
                    align-items: center; 
                }

                .map-main-title {
                    font-family: 'Mountains of Christmas', cursive;
                    font-size: clamp(2rem, 6vw, 3.5rem);
                    color: #ffd700;
                    text-shadow:
                        2px 2px 4px rgba(0, 0, 0, 0.8),
                        0 0 20px rgba(255, 215, 0, 0.6);
                    margin: 0;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 1rem;
                    animation: titleGlow 2s ease-in-out infinite;
                }

                @keyframes titleGlow {
                    0%, 100% { text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.8), 0 0 20px rgba(255, 215, 0, 0.6); }
                    50% { text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.8), 0 0 30px rgba(255, 215, 0, 0.9); }
                }

                .title-icon {
                    font-size: 0.8em;
                    animation: bounce 1s ease-in-out infinite;
                }

                .title-icon:last-child {
                    animation-delay: 0.5s;
                }

                @keyframes bounce {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-10px); }
                }

                .map-main-subtitle {
                    color: #a8d8ea;
                    font-size: clamp(0.9rem, 2.5vw, 1.2rem);
                    margin: 0.5rem 0 0;
                    text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
                }

                /* Gift Panel */
                .gift-panel {
                    max-width: 600px;
                    margin: 0 auto 2rem;
                    position: relative;
                    z-index: 10;
                }

                .gift-panel-inner {
                    display: flex;
                    gap: 0.5rem;
                    background: rgba(255, 255, 255, 0.1);
                    backdrop-filter: blur(10px);
                    border: 2px solid rgba(255, 215, 0, 0.3);
                    border-radius: 50px;
                    padding: 0.5rem;
                    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
                }

                .gift-icon {
                    margin: auto 0.5rem;
                    color: #ffd700;
                }

                .gift-input {
                    flex: 1;
                    background: rgba(0, 0, 0, 0.3);
                    border: none;
                    color: white;
                    padding: 0.75rem 1rem;
                    border-radius: 25px;
                    font-size: 1rem;
                    font-weight: 500;
                    letter-spacing: 1px;
                }

                .gift-input::placeholder {
                    color: rgba(255, 255, 255, 0.5);
                }

                .gift-input:focus {
                    outline: none;
                    background: rgba(0, 0, 0, 0.5);
                }

                .gift-button {
                    background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
                    color: #0a1628;
                    border: none;
                    padding: 0.75rem 2rem;
                    border-radius: 25px;
                    font-weight: 700;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    box-shadow: 0 4px 15px rgba(255, 215, 0, 0.4);
                }

                .gift-button:hover:not(:disabled) {
                    transform: translateY(-2px);
                    box-shadow: 0 6px 20px rgba(255, 215, 0, 0.6);
                }

                .gift-button:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }

                .gift-message {
                    margin-top: 0.75rem;
                    padding: 0.75rem;
                    border-radius: 12px;
                    text-align: center;
                    font-weight: 600;
                    animation: slideIn 0.3s ease;
                }

                .gift-message.success {
                    background: rgba(46, 125, 50, 0.3);
                    border: 2px solid #4caf50;
                    color: #a5d6a7;
                }

                .gift-message.error {
                    background: rgba(211, 47, 47, 0.3);
                    border: 2px solid #f44336;
                    color: #ffcdd2;
                }

                @keyframes slideIn {
                    from {
                        opacity: 0;
                        transform: translateY(-10px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                /* Map Landscape */
                .map-landscape {
                    position: relative;
                    width: 100%;
                    max-width: 1200px;
                    height: 600px;
                    margin: 0 auto;
                    background: linear-gradient(180deg, 
                        transparent 0%, 
                        rgba(255, 255, 255, 0.02) 50%,
                        rgba(255, 255, 255, 0.05) 100%);
                    border-radius: 20px;
                    z-index: 5;
                    overflow: hidden;
                }

                /* Add falling snow effect inside map */
                .map-landscape::before {
                    content: '❄️ ❄️ ❄️ ❄️ ❄️ ❄️ ❄️ ❄️ ❄️ ❄️';
                    position: absolute;
                    top: -20px;
                    left: 0;
                    width: 200%;
                    font-size: 1rem;
                    color: rgba(255, 255, 255, 0.6);
                    animation: snowDrift 25s linear infinite;
                    pointer-events: none;
                    z-index: 100;
                }

                @keyframes snowDrift {
                    0% { transform: translateX(0) translateY(0); }
                    100% { transform: translateX(-50%) translateY(620px); }
                }

                /* Hills */
                .hill {
                    position: absolute;
                    bottom: 0;
                    border-radius: 50% 50% 0 0;
                    opacity: 0.3;
                }

                .hill-1 {
                    left: -10%;
                    width: 40%;
                    height: 180px;
                    background: linear-gradient(180deg, #2d5a3d 0%, #1a3c2a 50%, #0c2e1c 100%);
                }

                .hill-2 {
                    left: 25%;
                    width: 50%;
                    height: 220px;
                    background: linear-gradient(180deg, #2d5a3d 0%, #1a3c2a 50%, #0c2e1c 100%);
                }

                .hill-3 {
                    right: -10%;
                    width: 45%;
                    height: 160px;
                    background: linear-gradient(180deg, #2d5a3d 0%, #1a3c2a 50%, #0c2e1c 100%);
                }

                /* Trees */
                .tree {
                    position: absolute;
                    font-size: 2rem;
                    animation: sway 3s ease-in-out infinite;
                    opacity: 0.7;
                    filter: drop-shadow(2px 2px 4px rgba(0, 0, 0, 0.5));
                    transition: transform 0.3s ease;
                }

                .tree:hover {
                    transform: scale(1.1) rotate(5deg);
                    opacity: 0.9;
                }

                .tree-1 { bottom: 15%; left: 8%; animation-delay: 0s; }
                .tree-2 { bottom: 25%; left: 25%; animation-delay: 0.5s; font-size: 2.5rem; }
                .tree-3 { bottom: 10%; right: 15%; animation-delay: 1s; }
                .tree-4 { bottom: 20%; right: 30%; animation-delay: 1.5s; font-size: 2.2rem; }
                .tree-5 { bottom: 12%; left: 45%; animation-delay: 2s; }

                @keyframes sway {
                    0%, 100% { transform: rotate(-2deg); }
                    50% { transform: rotate(2deg); }
                }

                /* Path SVG */
                .path-svg {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    pointer-events: none;
                    z-index: 1;
                }

                /* Sleigh Tracks */
                .path-svg path {
                    animation: dashMove 20s linear infinite;
                }

                @keyframes dashMove {
                    0% { stroke-dashoffset: 0; }
                    100% { stroke-dashoffset: 100; }
                }

                /* Stage Buildings */
                .stage-building {
                    position: absolute;
                    transform: translate(-50%, -50%);
                    cursor: pointer;
                    z-index: 10;
                    transition: all 0.3s ease;
                }

                .stage-building:hover:not(.stage-locked) {
                    transform: translate(-50%, -50%) scale(1.1);
                    z-index: 20;
                }

                .stage-locked {
                    cursor: not-allowed;
                    opacity: 0.5;
                    filter: grayscale(80%);
                }

                /* House Structure */
                .house {
                    position: relative;
                    width: 100px;
                    filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.4));
                }

                .roof {
                    position: relative;
                    width: 120px;
                    height: 50px;
                    background: #c41e3a;
                    clip-path: polygon(50% 0%, 0% 100%, 100% 100%);
                    margin: 0 auto;
                    filter: drop-shadow(0 -2px 4px rgba(0, 0, 0, 0.3));
                    left: 50%;
                    transform: translateX(-50%);
                }

                .chimney {
                    position: absolute;
                    top: 8px;
                    right: 25px;
                    width: 12px;
                    height: 18px;
                    background: #8b4513;
                    border-radius: 2px 2px 0 0;
                    box-shadow: inset -2px 0 4px rgba(0, 0, 0, 0.3);
                }

                .snow-cap {
                    position: absolute;
                    top: -3px;
                    left: 0;
                    width: 120px;
                    height: 10px;
                    background: white;
                    border-radius: 50% 50% 0 0;
                    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
                }

                .house-body {
                    width: 100px;
                    height: 70px;
                    background: linear-gradient(180deg, #8b1a2e 0%, #6d1423 100%);
                    border-radius: 0 0 8px 8px;
                    position: relative;
                    display: flex;
                    justify-content: space-around;
                    align-items: center;
                    padding: 10px;
                    border: 2px solid rgba(139, 26, 46, 0.8);
                }

                .window {
                    width: 20px;
                    height: 25px;
                    background: #ffd700;
                    border: 2px solid #8b4513;
                    border-radius: 4px;
                    box-shadow:
                        inset 0 0 10px rgba(255, 215, 0, 0.8),
                        0 0 10px rgba(255, 215, 0, 0.5);
                    animation: windowGlow 2s ease-in-out infinite;
                }

                @keyframes windowGlow {
                    0%, 100% { box-shadow: inset 0 0 10px rgba(255, 215, 0, 0.8), 0 0 10px rgba(255, 215, 0, 0.5); }
                    50% { box-shadow: inset 0 0 15px rgba(255, 215, 0, 1), 0 0 15px rgba(255, 215, 0, 0.8); }
                }

                .door {
                    width: 30px;
                    height: 40px;
                    background: linear-gradient(180deg, #6d4c41 0%, #4e342e 100%);
                    border: 2px solid #3e2723;
                    border-radius: 8px 8px 0 0;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 1.5rem;
                    box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.3);
                }

                .door::before {
                    content: '';
                    position: absolute;
                    top: 50%;
                    right: 2px;
                    width: 4px;
                    height: 4px;
                    background: #ffd700;
                    border-radius: 50%;
                    box-shadow: 0 0 4px rgba(255, 215, 0, 0.8);
                }

                .house-base {
                    width: 110px;
                    height: 8px;
                    background: white;
                    border-radius: 4px;
                    margin: 0 auto;
                    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
                }

                /* Stage States */
                .stage-completed .house-body {
                    background: linear-gradient(180deg, #2e7d32 0%, #1b5e20 100%);
                }

                .stage-active .house-body {
                    background: linear-gradient(180deg, #ffd700 0%, #ffa000 100%);
                    animation: activePulse 2s ease-in-out infinite;
                }

                .stage-unlocked .house-body {
                    background: linear-gradient(180deg, #1976d2 0%, #0d47a1 100%);
                }

                @keyframes activePulse {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(1.05); }
                }

                /* Stage Badge */
                .stage-badge {
                    position: absolute;
                    top: -15px;
                    right: -15px;
                    width: 32px;
                    height: 32px;
                    background: white;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
                    z-index: 5;
                }

                .stage-completed .stage-badge { background: #4caf50; color: white; }
                .stage-active .stage-badge { background: #ffd700; color: #0a1628; }
                .stage-unlocked .stage-badge { background: #2196f3; color: white; }
                .stage-locked .stage-badge { background: #757575; color: white; }

                /* Stage Label */
                .stage-label {
                    position: absolute;
                    bottom: -40px;
                    left: 50%;
                    transform: translateX(-50%);
                    background: rgba(0, 0, 0, 0.8);
                    color: white;
                    padding: 0.5rem 1rem;
                    border-radius: 20px;
                    font-size: 0.85rem;
                    font-weight: 600;
                    white-space: nowrap;
                    border: 2px solid rgba(255, 215, 0, 0.3);
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
                }

                /* Stage Glow */
                .stage-glow {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    width: 150px;
                    height: 150px;
                    transform: translate(-50%, -50%);
                    background: radial-gradient(circle, rgba(255, 215, 0, 0.4) 0%, transparent 70%);
                    border-radius: 50%;
                    animation: glowPulse 2s ease-in-out infinite;
                    z-index: -1;
                }

                @keyframes glowPulse {
                    0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.6; }
                    50% { transform: translate(-50%, -50%) scale(1.2); opacity: 1; }
                }

                /* Completed Star */
                .completed-star {
                    position: absolute;
                    top: -25px;
                    left: 50%;
                    transform: translateX(-50%);
                    font-size: 2rem;
                    animation: starRotate 3s linear infinite;
                }

                @keyframes starRotate {
                    from { transform: translateX(-50%) rotate(0deg); }
                    to { transform: translateX(-50%) rotate(360deg); }
                }

                /* Bonus Section */
                .bonus-container {
                    text-align: center;
                    margin-top: 3rem;
                    position: relative;
                    z-index: 10;
                }

                .bonus-button {
                    background: linear-gradient(135deg, #ff6b35 0%, #f7931e 50%, #ff6b35 100%);
                    background-size: 200% 200%;
                    color: white;
                    border: 3px solid #ffd700;
                    padding: 1rem 2.5rem;
                    border-radius: 50px;
                    font-size: 1.2rem;
                    font-weight: 700;
                    cursor: pointer;
                    display: inline-flex;
                    align-items: center;
                    gap: 0.75rem;
                    box-shadow:
                        0 8px 20px rgba(255, 107, 53, 0.4),
                        0 0 30px rgba(255, 215, 0, 0.3);
                    animation: bonusGradient 3s ease infinite, bonusBounce 2s ease-in-out infinite;
                    transition: transform 0.3s ease;
                }

                .bonus-button:hover {
                    transform: translateY(-5px);
                    box-shadow:
                        0 12px 30px rgba(255, 107, 53, 0.6),
                        0 0 40px rgba(255, 215, 0, 0.5);
                }

                @keyframes bonusGradient {
                    0%, 100% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                }

                @keyframes bonusBounce {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-10px); }
                }

                .bonus-icon {
                    font-size: 1.5rem;
                    animation: bonusIconSpin 4s linear infinite;
                }

                @keyframes bonusIconSpin {
                    0%, 90%, 100% { transform: rotate(0deg); }
                    95% { transform: rotate(360deg); }
                }

                .bonus-sparkle {
                    animation: sparkle 1.5s ease-in-out infinite;
                }

                @keyframes sparkle {
                    0%, 100% { opacity: 1; transform: scale(1); }
                    50% { opacity: 0.5; transform: scale(1.3); }
                }

                /* Responsive Design */
                @media (max-width: 768px) {
                    .santa-character { height: 60px; top: 10px; left: 10px; }
                    .grinch-character { height: 50px; bottom: 10px; right: 10px; }
                    .map-landscape { height: 500px; }
                    .house { width: 80px; }
                    .roof { 
                        width: 96px;
                        height: 40px;
                    }
                    .snow-cap { width: 96px; }
                    .house-body { width: 80px; height: 56px; }
                    .window { width: 16px; height: 20px; }
                    .door { width: 24px; height: 32px; font-size: 1.2rem; }
                    .stage-label { font-size: 0.75rem; padding: 0.4rem 0.8rem; }
                    .tree { font-size: 1.5rem; }
                    .bonus-button { font-size: 1rem; padding: 0.8rem 2rem; }
                    /* Adjust timer on smaller screens */
                    .event-timer { width: 100%; box-sizing: border-box; }
                }

                @media (max-width: 480px) {
                    .santa-character { height: 50px; top: 5px; left: 5px; }
                    .grinch-character { height: 40px; bottom: 5px; right: 5px; filter: blur(0.5px) grayscale(40%); }
                    .map-landscape { height: 400px; }
                    .house { width: 60px; }
                    .roof { 
                        width: 72px;
                        height: 30px;
                    }
                    .snow-cap { width: 72px; height: 8px; }
                    .chimney { width: 10px; height: 14px; right: 18px; top: 6px; }
                    .house-body { width: 60px; height: 42px; padding: 6px; }
                    .window { width: 12px; height: 15px; }
                    .door { width: 18px; height: 24px; font-size: 1rem; }
                    .stage-label { font-size: 0.65rem; bottom: -30px; }
                    .stage-badge { width: 24px; height: 24px; top: -10px; right: -10px; }
                    .stage-badge svg { width: 12px; height: 12px; }
                }
            `}</style>
        </div>
    );
};

export default MapPage;