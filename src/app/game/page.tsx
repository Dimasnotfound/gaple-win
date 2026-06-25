'use client';
import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useGameStore } from '@/store/gameStore';
import { Tile } from '@/domain/domino/types';
import { tileId, tileContains } from '@/domain/domino/tiles';
import { deriveBoard, getBoardEnds } from '@/domain/domino/board';
import { getLegalPlacements, hasLegalMove } from '@/domain/domino/legalMoves';
import { derivePassConstraints, getPlayerExcludedNumbers } from '@/domain/domino/constraints';
import { derivePlayerCardCounts, deriveRemainingTiles } from '@/domain/domino/reducer';
import { DominoHand } from '@/components/domino/DominoHand';
import { DominoTile } from '@/components/domino/DominoTile';
import { PlayerBadge } from '@/components/game/PlayerBadge';
import { RecommendationStrip } from '@/components/game/RecommendationStrip';
import { OpponentMoveContent } from '@/components/game/OpponentMoveSheet';
import { HistoryContent } from '@/components/game/HistorySheet';
import { PredictionContent } from '@/components/game/PredictionSheet';
import { Button } from '@/components/ui/Button';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { useToast } from '@/components/ui/Toast';
import { triggerHaptic } from '@/lib/haptics';
import { Undo2, Menu } from 'lucide-react';
import { cn } from '@/lib/utils';
import { pct } from '@/lib/format';

export default function GamePage() {
  const router = useRouter();
  const { show: toast } = useToast();

  // Only select primitive/stable data from store
  const config = useGameStore((s) => s.config);
  const players = useGameStore((s) => s.players);
  const actions = useGameStore((s) => s.actions);
  const currentPlayerId = useGameStore((s) => s.currentPlayerId);
  const recommendation = useGameStore((s) => s.recommendation);
  const initialMyHand = useGameStore((s) => s.initialMyHand);
  const addAction = useGameStore((s) => s.addAction);
  const undo = useGameStore((s) => s.undo);
  const setPhase = useGameStore((s) => s.setPhase);
  const computeRecommendation = useGameStore((s) => s.computeRecommendation);

  // All derived values in ONE useMemo — keyed only on actions.length (a primitive)
  const derived = useMemo(() => {
    const board = deriveBoard(actions);
    const boardEnds = getBoardEnds(board);
    const playerCounts = derivePlayerCardCounts(players, actions);
    const constraints = derivePassConstraints(actions);
    const remaining = deriveRemainingTiles(initialMyHand, actions);

    // My hand
    const userId = players.find((p) => p.isUser)?.id || '';
    const played = new Set<string>();
    for (const a of actions) {
      if (a.type === 'PLAY' && a.playerId === userId) played.add(tileId(a.tile));
    }
    const myHand = initialMyHand.filter((t) => !played.has(tileId(t)));

    return { board, boardEnds, playerCounts, constraints, remaining, myHand, userId };
    // players & initialMyHand are set once during setup, won't change during game
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actions.length]);

  const { board, boardEnds, playerCounts, constraints, remaining, myHand, userId } = derived;

  const isMyTurn = currentPlayerId === userId;
  const currentPlayer = useMemo(
    () => players.find((p) => p.id === currentPlayerId),
    [players, currentPlayerId]
  );

  const legalMoves = useMemo(() => {
    if (!isMyTurn) return [];
    return getLegalPlacements(myHand, board);
  }, [isMyTurn, myHand, board]);

  const legalTileIds = useMemo(
    () => new Set(legalMoves.map((m) => tileId(m.tile))),
    [legalMoves]
  );

  const bestTileId = recommendation?.moves[0]?.placement
    ? tileId(recommendation.moves[0].placement.tile)
    : undefined;

  const [selectedTile, setSelectedTile] = useState<Tile | null>(null);
  const [showOpponentSheet, setShowOpponentSheet] = useState(false);
  const [showRecommendationSheet, setShowRecommendationSheet] = useState(false);
  const [showSideChoice, setShowSideChoice] = useState<{ tile: Tile; playerId: string } | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showPrediction, setShowPrediction] = useState<string | null>(null);

  // Ref to prevent game-end loop
  const pushedResult = useRef(false);

  // Compute recommendation on my turn
  useEffect(() => {
    if (isMyTurn) computeRecommendation();
  }, [isMyTurn, actions.length, computeRecommendation]);

  // Check if game is over — only on actions.length change, guarded by ref
  useEffect(() => {
    if (pushedResult.current) return;
    if (actions.length === 0) return;

    let done = false;
    for (const p of players) {
      if ((playerCounts.get(p.id) || 0) <= 0) {
        done = true;
        break;
      }
    }

    if (!done && boardEnds) {
      // Check blocked — all players have no legal moves
      const allBlocked = players.every((p) => {
        if ((playerCounts.get(p.id) || 0) <= 0) return true;
        if (p.isUser) return !hasLegalMove(myHand, board);
        const excluded = getPlayerExcludedNumbers(p.id, constraints);
        return excluded.has(boardEnds[0]) && excluded.has(boardEnds[1]);
      });
      if (allBlocked) done = true;
    }

    if (done) {
      pushedResult.current = true;
      setPhase('result');
      router.push('/result');
    }
    // Only re-run when actions array changes (length changes trigger new derived)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actions.length, players, playerCounts, constraints, myHand, board, boardEnds, setPhase, router]);

  const handleSelectMyTile = useCallback((tile: Tile) => {
    triggerHaptic();
    setSelectedTile((prev) =>
      prev && tileId(prev) === tileId(tile) ? null : tile
    );
  }, []);

  const handlePlayMyTile = () => {
    if (!selectedTile || !isMyTurn) return;
    const placements = legalMoves.filter((m) => tileId(m.tile) === tileId(selectedTile));
    if (placements.length === 0) return;

    if (placements.length === 1) {
      addAction({ type: 'PLAY', playerId: userId, tile: selectedTile, side: placements[0].side });
      setSelectedTile(null);
      toast('Kartu berhasil dimainkan');
    } else {
      setShowSideChoice({ tile: selectedTile, playerId: userId });
    }
  };

  const handleOpponentSelect = (tile: Tile, side: 'LEFT' | 'RIGHT' | 'OPENING') => {
    if (boardEnds && boardEnds[0] !== boardEnds[1] &&
      tileContains(tile, boardEnds[0]) && tileContains(tile, boardEnds[1])) {
      setShowSideChoice({ tile, playerId: currentPlayerId });
      setShowOpponentSheet(false);
      return;
    }
    addAction({ type: 'PLAY', playerId: currentPlayerId, tile, side });
    setShowOpponentSheet(false);
    toast('Kartu berhasil dicatat');
  };

  const handleOpponentPass = () => {
    if (!boardEnds) return;
    addAction({ type: 'PASS', playerId: currentPlayerId, observedEnds: boardEnds });
    setShowOpponentSheet(false);
    const pName = currentPlayer?.name || currentPlayerId;
    toast(`${pName} diperkirakan tidak memiliki ${boardEnds[0]} atau ${boardEnds[1]}`);
  };

  const handleMyPass = () => {
    if (!boardEnds) return;
    addAction({ type: 'PASS', playerId: userId, observedEnds: boardEnds });
    setSelectedTile(null);
    toast('Anda pass');
  };

  const handleSideChosen = (side: 'LEFT' | 'RIGHT') => {
    if (!showSideChoice) return;
    addAction({ type: 'PLAY', playerId: showSideChoice.playerId, tile: showSideChoice.tile, side });
    setShowSideChoice(null);
    setSelectedTile(null);
    toast('Kartu berhasil dicatat');
  };

  const excludedForCurrent = useMemo(() => {
    if (isMyTurn) return new Set<number>();
    return getPlayerExcludedNumbers(currentPlayerId, constraints);
  }, [isMyTurn, currentPlayerId, constraints]);

  const canPass = isMyTurn
    ? (legalMoves.length === 0 && boardEnds !== null)
    : true;

  return (
    <div className="flex flex-col min-h-[100dvh]">
      {/* Top bar */}
      <div className="sticky top-0 z-10 bg-[var(--bg)] px-3 py-2 flex items-center justify-between border-b border-[var(--divider)]">
        <span className="text-sm font-semibold text-[var(--text-muted)]">Gaple Assist</span>
        <div className="flex items-center gap-2">
          <span className="text-xs text-[var(--text-muted)] font-mono">
            Ronde {actions.filter((a) => a.type === 'PLAY').length + 1}
          </span>
          <button onClick={() => { undo(); toast('Aksi terakhir dibatalkan'); }}
            disabled={actions.length === 0}
            className="p-2 text-[var(--text-muted)] disabled:opacity-30 min-w-[44px] min-h-[44px]" aria-label="Undo">
            <Undo2 size={18} />
          </button>
          <button onClick={() => setShowMenu(!showMenu)}
            className="p-2 text-[var(--text-muted)] min-w-[44px] min-h-[44px]" aria-label="Menu">
            <Menu size={18} />
          </button>
        </div>
      </div>

      {/* Opponent badges */}
      <div className="px-3 py-2 space-y-1.5">
        {players.filter((p) => !p.isUser).map((p) => {
          const excluded = [...getPlayerExcludedNumbers(p.id, constraints)];
          return (
            <button
              key={p.id}
              className="w-full text-left"
              onClick={() => setShowPrediction(p.id)}
            >
              <PlayerBadge
                name={p.name}
                cardCount={playerCounts.get(p.id) || 0}
                isCurrentTurn={currentPlayerId === p.id}
                excluded={excluded}
              />
            </button>
          );
        })}
      </div>

      {/* Board area */}
      <div className="px-3 py-2">
        <div className="bg-[var(--surface-1)] rounded-[var(--r-panel)] p-3 min-h-[60px]">
          {boardEnds ? (
            <div className="space-y-2">
              <div className="flex items-center justify-center gap-2 text-sm">
                <span className="text-[var(--text-muted)]">Ujung:</span>
                <span className="text-xl font-bold text-[var(--accent)] font-mono">{boardEnds[0]}</span>
                <span className="text-[var(--text-muted)]">•</span>
                <span className="text-xl font-bold text-[var(--accent)] font-mono">{boardEnds[1]}</span>
              </div>
              <div className="flex gap-1.5 overflow-x-auto scrollbar-none justify-center">
                {actions.filter((a) => a.type === 'PLAY').slice(-5).map((a) => (
                  a.type === 'PLAY' && <DominoTile key={a.id} tile={a.tile} size="sm" />
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-[var(--text-muted)] text-center py-2">
              Papan kosong — {isMyTurn ? 'mainkan kartu pertama' : 'catat kartu pembuka'}
            </p>
          )}
        </div>
      </div>

      {/* Turn indicator */}
      <div className="px-3 py-1">
        <p className={cn(
          'text-sm font-semibold text-center font-mono',
          isMyTurn ? 'text-[var(--accent)]' : 'text-[var(--warning)]'
        )}>
          {isMyTurn ? 'Giliran Anda' : `Giliran ${currentPlayer?.name}`}
        </p>
      </div>

      {/* Recommendation strip */}
      {isMyTurn && recommendation && recommendation.moves.length > 0 && (
        <div className="px-3 py-1 animate-fade-in">
          <RecommendationStrip
            recommendation={recommendation}
            onOpenDetail={() => setShowRecommendationSheet(true)}
          />
        </div>
      )}

      <div className="flex-1" />

      {/* My hand */}
      {isMyTurn && (
        <div className="px-2 py-2 border-t border-[var(--divider)]">
          <p className="text-xs text-[var(--text-muted)] px-3 pb-1.5 font-semibold tracking-wide">Kartu Anda ({myHand.length})</p>
          <DominoHand
            tiles={myHand}
            legalIds={legalTileIds}
            recommendedId={bestTileId}
            selectedId={selectedTile ? tileId(selectedTile) : undefined}
            onSelect={handleSelectMyTile}
          />
        </div>
      )}

      {/* Bottom action bar */}
      <div className="sticky bottom-0 bg-[var(--bg)] border-t border-[var(--divider)] px-3 py-2 flex gap-2"
        style={{ paddingBottom: 'max(8px, env(safe-area-inset-bottom))' }}>
        {isMyTurn ? (
          <>
            <Button variant="secondary" className="!h-11 text-sm flex-1"
              onClick={handleMyPass} disabled={!canPass}>
              PASS
            </Button>
            <Button className="!h-11 text-sm flex-[2]"
              onClick={handlePlayMyTile}
              disabled={!selectedTile || !legalTileIds.has(selectedTile ? tileId(selectedTile) : '')}>
              Mainkan
            </Button>
          </>
        ) : (
          <>
            <Button variant="secondary" className="!h-11 text-sm flex-1"
              onClick={handleOpponentPass} disabled={!boardEnds}>
              PASS
            </Button>
            <Button className="!h-11 text-sm flex-[2]"
              onClick={() => setShowOpponentSheet(true)}>
              Catat kartu keluar
            </Button>
          </>
        )}
      </div>

      {/* Bottom sheets */}
      <BottomSheet open={showOpponentSheet} onClose={() => setShowOpponentSheet(false)} title={`Kartu ${currentPlayer?.name}`}>
        <OpponentMoveContent
          unseenTiles={remaining}
          boardEnds={boardEnds}
          excludedNumbers={excludedForCurrent}
          onSelect={handleOpponentSelect}
          onPass={() => { handleOpponentPass(); setShowOpponentSheet(false); }}
        />
      </BottomSheet>

      <BottomSheet open={!!showSideChoice} onClose={() => setShowSideChoice(null)} title="Pilih sisi">
        {showSideChoice && boardEnds && (
          <div className="space-y-3">
            <div className="flex justify-center">
              <DominoTile tile={showSideChoice.tile} size="lg" />
            </div>
            <Button fullWidth variant="secondary" onClick={() => handleSideChosen('LEFT')}>
              Pasang ke kiri — ujung {boardEnds[0]}
            </Button>
            <Button fullWidth variant="secondary" onClick={() => handleSideChosen('RIGHT')}>
              Pasang ke kanan — ujung {boardEnds[1]}
            </Button>
          </div>
        )}
      </BottomSheet>

      <BottomSheet open={showRecommendationSheet} onClose={() => setShowRecommendationSheet(false)} title="Rekomendasi">
        {recommendation && recommendation.moves.length > 0 && (
          <div className="space-y-4">
            {recommendation.moves.map((move, i) => (
              <div key={i} className="bg-[var(--surface-1)] rounded-[var(--r-panel)] p-3 space-y-2">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-[var(--accent)] font-mono">{i + 1}.</span>
                  <DominoTile tile={move.placement.tile} size="sm" />
                  <span className="text-sm text-[var(--text-secondary)]">
                    → ujung {move.placement.side === 'LEFT' ? 'kiri' : move.placement.side === 'RIGHT' ? 'kanan' : 'pembuka'}
                  </span>
                </div>
                {recommendation.status === 'SIMULATED' && (
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                    <span className="text-[var(--text-muted)]">Menang langsung:</span>
                    <span className="text-right font-mono">{pct(move.metrics.directWinRate)}</span>
                    <span className="text-[var(--text-muted)]">Menang tertutup:</span>
                    <span className="text-right font-mono">{pct(move.metrics.blockedWinRate)}</span>
                    <span className="text-[var(--text-muted)]">Lawan pass:</span>
                    <span className="text-right font-mono">{pct(move.metrics.nextPlayerPassRate)}</span>
                    <span className="text-[var(--text-muted)]">Risiko terkunci:</span>
                    <span className="text-right font-mono">{pct(move.metrics.selfLockRisk)}</span>
                  </div>
                )}
                <ul className="text-xs text-[var(--text-muted)] space-y-0.5">
                  {move.reasons.map((r, j) => <li key={j}>• {r}</li>)}
                </ul>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full inline-block ${
                  move.confidence === 'tinggi' ? 'bg-[var(--accent-soft)] text-[var(--accent)]' :
                  move.confidence === 'sedang' ? 'bg-yellow-900/30 text-[var(--warning)]' :
                  'bg-red-900/30 text-[var(--danger)]'
                }`}>
                  Keyakinan: {move.confidence}
                </span>
              </div>
            ))}
            <p className="text-[10px] text-[var(--text-muted)] text-center">
              Prediksi berasal dari kartu yang belum terlihat, jumlah kartu tersisa, dan kejadian pass.
            </p>
          </div>
        )}
      </BottomSheet>

      <BottomSheet open={showMenu} onClose={() => setShowMenu(false)} title="Menu">
        <div className="space-y-2">
          <Button fullWidth variant="secondary" onClick={() => { setShowMenu(false); setShowHistory(true); }}>
            Riwayat
          </Button>
          <Button fullWidth variant="secondary" onClick={() => { setShowMenu(false); router.push('/settings'); }}>
            Pengaturan
          </Button>
          <Button fullWidth variant="danger" onClick={() => {
            if (confirm('Akhiri permainan ini?')) { setPhase('result'); router.push('/result'); }
          }}>
            Akhiri permainan
          </Button>
        </div>
      </BottomSheet>

      <BottomSheet open={showHistory} onClose={() => setShowHistory(false)} title="Riwayat">
        <HistoryContent actions={actions} onUndo={() => { undo(); toast('Aksi terakhir dibatalkan'); }} />
      </BottomSheet>

      <BottomSheet open={!!showPrediction} onClose={() => setShowPrediction(null)} title="Prediksi">
        {showPrediction && (
          <PredictionContent
            playerId={showPrediction}
            playerName={players.find((p) => p.id === showPrediction)?.name || showPrediction}
          />
        )}
      </BottomSheet>
    </div>
  );
}
