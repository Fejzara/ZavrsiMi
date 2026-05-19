import { useState } from "react";
import { useAuth, SignInButton } from "@clerk/clerk-react";
import { useCreateOffer, useDeleteOffer, useAcceptOffer, useRejectOffer } from "../hooks/useOffers";
import UserBadges from "./UserBadges";
import {
  SendIcon,
  Trash2Icon,
  MessageSquareTextIcon,
  LogInIcon,
  CheckIcon,
  XIcon,
  ClockIcon,
  User,
} from "lucide-react";

function timeAgo(date) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);
  if (days > 0) return `prije ${days} d`;
  if (hours > 0) return `prije ${hours} h`;
  if (mins > 0) return `prije ${mins} min`;
  return "upravo sada";
}

function statusMeta(status) {
  if (status === "accepted")
    return { label: "Prihvaćena", className: "badge-success" };
  if (status === "rejected")
    return { label: "Odbijena", className: "badge-error" };
  return { label: "Na čekanju", className: "badge-warning" };
}

function OffersSection({
  taskId,
  offers = [],
  currentUserId,
  posterId,
  canOffer = true, // Dolazi iz TaskPage.jsx (task.status === "open")
}) {
  const { isSignedIn } = useAuth();
  const [message, setMessage] = useState("");
  const [price, setPrice] = useState("");
  
  const createOffer = useCreateOffer();
  const deleteOffer = useDeleteOffer(taskId);
  const acceptOffer = useAcceptOffer(taskId);
  const rejectOffer = useRejectOffer(taskId);

  const isTaskOwner = currentUserId === posterId;
  
  // Forma se prikazuje samo ako je korisnik prijavljen, nije vlasnik i ako task još prima ponude
  const showOfferForm = isSignedIn && !isTaskOwner && canOffer;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!message.trim() || !price) return;
    createOffer.mutate(
      { taskId, message, price: Number(price) },
      {
        onSuccess: () => {
          setMessage("");
          setPrice("");
        },
      }
    );
  };

  const sortedOffers = [...offers].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between border-b border-base-content/10 pb-4">
        <div>
          <h3 className="text-lg font-semibold tracking-tight text-base-content">
            Ponude
          </h3>
          <p className="text-sm text-base-content/55 mt-0.5">
            {canOffer 
              ? "Izaberi izvršitelja po cijeni i poruci." 
              : "Izvršitelj je odabran i zadatak je u toku."}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center rounded-full bg-base-200 px-3 py-1 text-sm font-medium text-base-content/80">
            Ukupno: {offers.length}
          </span>
        </div>
      </div>

      {/* Poruka za neprijavljene korisnike - prikazuj samo ako je task otvoren */}
      {!isSignedIn && canOffer && (
        <div className="flex flex-col gap-3 rounded-2xl border border-base-content/10 bg-base-200/40 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-base-content/70">
            Prijavi se da pošalješ ponudu.
          </p>
          <SignInButton mode="modal">
            <button type="button" className="btn btn-primary rounded-full px-6 gap-2 shrink-0">
              <LogInIcon className="size-4" />
              Prijavi se
            </button>
          </SignInButton>
        </div>
      )}

      {/* Obavijest da je task zatvoren za nove ponude */}
      {!canOffer && (
        <div className="rounded-2xl border border-warning/20 bg-warning/5 px-4 py-3 text-sm text-warning-content/80 flex items-center gap-2">
          <ClockIcon className="size-4" />
          Zadatak je dodijeljen i više ne prima nove ponude.
        </div>
      )}

      {showOfferForm && (
        <form
          id="offer-form"
          onSubmit={handleSubmit}
          className="rounded-2xl border border-primary/20 bg-linear-to-br from-base-100 to-base-200/80 p-4 sm:p-5 shadow-sm"
        >
          {/* ... tvoj postojeći kod forme ... */}
          <div className="flex items-center gap-2 mb-3">
            <MessageSquareTextIcon className="size-5 text-primary" />
            <span className="font-semibold text-base-content">Tvoja ponuda</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_140px]">
            <label className="form-control w-full">
              <textarea
                className="textarea textarea-bordered w-full min-h-[100px] rounded-xl text-sm bg-base-100"
                placeholder="Npr. mogu sutra ujutro..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                disabled={createOffer.isPending}
                required
              />
            </label>
            <label className="form-control w-full sm:self-end">
              <input
                type="number"
                className="input input-bordered w-full rounded-xl bg-base-100 font-semibold"
                placeholder="0 KM"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                disabled={createOffer.isPending}
                required
              />
            </label>
          </div>
          <div className="mt-4 flex justify-end">
            <button type="submit" className="btn btn-primary rounded-full px-8" disabled={createOffer.isPending}>
               {createOffer.isPending ? <span className="loading loading-spinner" /> : "Pošalji ponudu"}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3 max-h-[min(70vh,520px)] overflow-y-auto pr-1 pt-3">
        {sortedOffers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-base-content/15 bg-base-200/20 py-14 text-center">
            <p className="text-sm font-medium text-base-content/60">Još nema ponuda</p>
          </div>
        ) : (
          sortedOffers.map((offer) => {
            const meta = statusMeta(offer.status);
            const isWorker = currentUserId === offer.workerId;
            const workerName = [offer.worker?.ime, offer.worker?.prezime].filter(Boolean).join(" ") || "Korisnik";

            return (
              <article key={offer.id} className="rounded-2xl border border-base-content/8 bg-base-100 p-4 shadow-sm">
                <div className="flex gap-4">
                  <div className="avatar shrink-0"> 
                    <div className="w-12 h-12 rounded-full ring-2 ring-base-200 ring-offset-2">
                      <img src={offer.worker?.imageUrl} alt="" className="object-cover" />
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">    
                      <div className="flex items-center gap-2">
                      {/* Izbaci flex-grow / grow odavde */}
                      <p className="font-semibold text-base-content flex-none">
                        {workerName}
                      </p>
                      <UserBadges userId={offer.workerId} />
                    </div>
                        <div className="flex gap-2 items-center mt-1 mb-2">
                           <span className={`badge badge-sm ${meta.className}`}>{meta.label}</span>
                           <span className="text-[10px] text-base-content/40">{timeAgo(offer.createdAt)}</span>
                        </div>
            
                      </div>
                      <p className="text-xl font-bold text-success text-right">{offer.price} KM</p>
                    </div>

                    <p className="mt-3 text-sm text-base-content/75 whitespace-pre-wrap">{offer.message}</p>

                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-base-content/6 pt-3">
                      {/* KOMANDA PRIHVATI: Vidljiva samo ako je vlasnik I ako task još uvijek ima status "open" (canOffer) */}
                      {isTaskOwner && canOffer && offer.status === "pending" && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                            if(confirm("Prihvatanjem ove ponude, zadatak će preći u fazu izvršavanja?")) {
                              // Šaljemo offerId za promjenu statusa ponude i workerId za promjenu statusa taska
                              acceptOffer.mutate({ 
                                offerId: offer.id, 
                                workerId: offer.workerId 
                              });
                            }
                          }}
                            className="btn btn-success btn-sm rounded-full gap-1.5 px-4"
                            disabled={acceptOffer.isPending || rejectOffer.isPending}
                          >
                            <CheckIcon className="size-3.5" /> Prihvati
                          </button>
                          <button
                            type="button"
                            onClick={() => rejectOffer.mutate({ offerId: offer.id })}
                            className="btn btn-outline btn-sm rounded-full gap-1.5 px-4"
                            disabled={acceptOffer.isPending || rejectOffer.isPending}
                          >
                            <XIcon className="size-3.5" /> Odbij
                          </button>
                        </>
                      )}

                      {/* Brisanje ponude - sakrij ako je ponuda već prihvaćena/odbijena */}
                      {isWorker && offer.status === "pending" && (
                        <button
                          type="button"
                          onClick={() => { if (confirm("Obriši ponudu?")) deleteOffer.mutate({ offerId: offer.id }); }}
                          className="btn btn-ghost btn-sm text-error"
                          disabled={deleteOffer.isPending}
                        >
                          <Trash2Icon className="size-3.5" /> Obriši
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}

export default OffersSection;