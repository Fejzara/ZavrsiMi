import { useState } from "react";
import { useAuth, SignInButton } from "@clerk/clerk-react";
import { useCreateOffer, useDeleteOffer, useAcceptOffer, useRejectOffer } from "../hooks/useOffers";
import { SendIcon, Trash2Icon, TagIcon, LogInIcon, BanknoteIcon } from "lucide-react";


function OffersSection({ taskId, offers = [], currentUserId, posterId }) {
  const { isSignedIn } = useAuth();
  const [message, setMessage] = useState("");
  const [price, setPrice] = useState("");
  const createOffer = useCreateOffer();
  const deleteOffer = useDeleteOffer(taskId);
  const acceptOffer = useAcceptOffer(taskId);
  const rejectOffer = useRejectOffer(taskId);
    const getStatusBadge = (status) => {
    if (status === "accepted") return <span className="badge badge-success badge-sm">Prihvaćena</span>;
    if (status === "rejected") return <span className="badge badge-error badge-sm">Odbijena</span>;
    return <span className="badge badge-warning badge-sm">Na čekanju</span>;
    };
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!message.trim() || !price) return;
    createOffer.mutate(
      { taskId, message, price: Number(price) },
      { onSuccess: () => { setMessage(""); setPrice(""); } }
    );
  };

  const isTaskOwner = currentUserId === posterId;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <TagIcon className="size-5 text-primary" />
        <h3 className="font-bold">Ponude</h3>
        <span className="badge badge-neutral badge-sm">{offers.length}</span>
      </div>

      {/* FORMA ZA PONUDU — ne prikazuj vlasniku taska */}
      {isSignedIn && !isTaskOwner ? (
        <form onSubmit={handleSubmit} className="space-y-2">
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="Cijena (KM)"
              className="input input-bordered input-sm w-32 bg-base-200"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              disabled={createOffer.isPending}
              min="1"
              required
            />
            <input
              type="text"
              placeholder="Opiši svoju ponudu..."
              className="input input-bordered input-sm flex-1 bg-base-200"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={createOffer.isPending}
            />
            <button
              type="submit"
              className="btn btn-primary btn-sm btn-square"
              disabled={createOffer.isPending || !message.trim() || !price}
            >
              {createOffer.isPending ? (
                <span className="loading loading-spinner loading-xs" />
              ) : (
                <SendIcon className="size-4" />
              )}
            </button>
          </div>
        </form>
      ) : !isSignedIn ? (
        <div className="flex items-center justify-between bg-base-200 rounded-lg p-3">
          <span className="text-sm text-base-content/60">Prijavi se da ponudiš svoju uslugu</span>
          <SignInButton mode="modal">
            <button className="btn btn-primary btn-sm gap-1">
              <LogInIcon className="size-4" />
              Prijavi se
            </button>
          </SignInButton>
        </div>
      ) : null}

      {/* LISTA PONUDA */}
      <div className="space-y-2 max-h-80 overflow-y-auto">
        {offers.length === 0 ? (
          <div className="text-center py-8 text-base-content/50">
            <TagIcon className="size-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Još nema ponuda. Budi prvi!</p>
          </div>
        ) : (
          offers.map((offer) => (
            <div key={offer.id} className="chat chat-start">
              <div className="chat-image avatar">
                <div className="w-8 rounded-full">
                  <img src={offer.worker?.imageUrl} alt={offer.worker?.ime} />
                </div>
              </div>
              <div className="chat-header text-xs opacity-70 mb-1">
                {offer.worker?.ime} {offer.worker?.prezime}
                <time className="ml-2 text-xs opacity-50">
                  {new Date(offer.createdAt).toLocaleDateString("bs-BA")}
                </time>
              </div>
              <div className="chat-bubble chat-bubble-neutral text-sm space-y-1">
                <div className="flex items-center gap-1 font-bold text-primary">
                  <BanknoteIcon className="size-4" />
                  {offer.price} KM
                </div>
                <p>{offer.message}</p>
              </div>
              {currentUserId === offer.workerId && (
                <div className="chat-footer flex items-center gap-2 mt-1">
                {getStatusBadge(offer.status)}
                {/* Vlasnik taska može prihvatiti/odbiti */}
                {currentUserId === posterId && offer.status === "pending" && (
                    <>
                    <button
                        onClick={() => acceptOffer.mutate({ offerId: offer.id })}
                        className="btn btn-success btn-xs"
                        disabled={acceptOffer.isPending}
                    >
                        Prihvati
                    </button>
                    <button
                        onClick={() => rejectOffer.mutate({ offerId: offer.id })}
                        className="btn btn-error btn-xs"
                        disabled={rejectOffer.isPending}
                    >
                        Odbij
                    </button>
                    </>
                )}
                  <button
                    onClick={() =>
                      confirm("Obriši ponudu?") && deleteOffer.mutate({ offerId: offer.id })
                    }
                    className="btn btn-ghost btn-xs text-error"
                    disabled={deleteOffer.isPending}
                  >
                    {deleteOffer.isPending ? (
                      <span className="loading loading-spinner loading-xs" />
                    ) : (
                      <Trash2Icon className="size-3" />
                    )}
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default OffersSection;