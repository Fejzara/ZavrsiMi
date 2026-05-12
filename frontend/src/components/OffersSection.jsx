import { useState } from "react";
import { useAuth, SignInButton } from "@clerk/clerk-react";
import { useCreateOffer, useDeleteOffer, useAcceptOffer, useRejectOffer } from "../hooks/useOffers";
import {
  SendIcon,
  Trash2Icon,
  MessageSquareTextIcon,
  LogInIcon,
  CheckIcon,
  XIcon,
  ClockIcon,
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
  canOffer = true,
}) {
  const { isSignedIn } = useAuth();
  const [message, setMessage] = useState("");
  const [price, setPrice] = useState("");
  const createOffer = useCreateOffer();
  const deleteOffer = useDeleteOffer(taskId);
  const acceptOffer = useAcceptOffer(taskId);
  const rejectOffer = useRejectOffer(taskId);

  const isTaskOwner = currentUserId === posterId;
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
      {/* Header — Airtasker-style “Quotes / Offers” block */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between border-b border-base-content/10 pb-4">
        <div>
          <h3 className="text-lg font-semibold tracking-tight text-base-content">
            Ponude
          </h3>
          <p className="text-sm text-base-content/55 mt-0.5">
            Izaberi izvršitelja po cijeni i poruci — kao na marketplaceu.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center rounded-full bg-base-200 px-3 py-1 text-sm font-medium text-base-content/80">
            Ukupno: {offers.length}
          </span>
        </div>
      </div>

      {/* CTA + forma za taskere */}
      {!isSignedIn && (
        <div className="flex flex-col gap-3 rounded-2xl border border-base-content/10 bg-base-200/40 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-base-content/70">
            Prijavi se da pošalješ ponudu i dogovoriš cijenu s objaviteljem.
          </p>
          <SignInButton mode="modal">
            <button type="button" className="btn btn-primary rounded-full px-6 gap-2 shrink-0">
              <LogInIcon className="size-4" />
              Prijavi se
            </button>
          </SignInButton>
        </div>
      )}

      {isSignedIn && !isTaskOwner && !canOffer && (
        <div className="rounded-2xl border border-base-content/10 bg-base-200/30 px-4 py-3 text-sm text-base-content/60">
          Zadatak više ne prima nove ponude.
        </div>
      )}

      {showOfferForm && (
        <form
          id="offer-form"
          onSubmit={handleSubmit}
          className="rounded-2xl border border-primary/20 bg-linear-to-br from-base-100 to-base-200/80 p-4 sm:p-5 shadow-sm"
        >
          <div className="flex items-center gap-2 mb-3">
            <MessageSquareTextIcon className="size-5 text-primary" />
            <span className="font-semibold text-base-content">Tvoja ponuda</span>
          </div>
          <p className="text-xs text-base-content/50 mb-4">
            Napiši kratko šta nudiš i po kojoj cijeni — objavitelj vidi sve ponude na jednom mjestu.
          </p>
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_140px]">
            <label className="form-control w-full">
              <span className="label py-1">
                <span className="label-text text-xs font-medium text-base-content/60">
                  Poruka
                </span>
              </span>
              <textarea
                className="textarea textarea-bordered w-full min-h-[100px] rounded-xl text-sm resize-y bg-base-100"
                placeholder="Npr. mogu sutra ujutro, imam alat i iskustvo s sličnim poslovima…"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                disabled={createOffer.isPending}
                required
              />
            </label>
            <label className="form-control w-full sm:self-end">
              <span className="label py-1">
                <span className="label-text text-xs font-medium text-base-content/60">
                  Cijena (KM)
                </span>
              </span>
              <input
                type="number"
                className="input input-bordered w-full rounded-xl bg-base-100 text-base font-semibold tabular-nums"
                placeholder="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                disabled={createOffer.isPending}
                min="1"
                step="1"
                required
              />
            </label>
          </div>
          <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="submit"
              className="btn btn-primary rounded-full px-8 gap-2 min-h-11"
              disabled={createOffer.isPending || !message.trim() || !price}
            >
              {createOffer.isPending ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                <>
                  <SendIcon className="size-4" />
                  Pošalji ponudu
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Lista ponuda — kartice kao “quotes” */}
      <div className="space-y-3 max-h-[min(70vh,520px)] overflow-y-auto pr-1">
        {sortedOffers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-base-content/15 bg-base-200/20 py-14 text-center">
            <MessageSquareTextIcon className="size-10 mx-auto mb-3 text-base-content/20" />
            <p className="text-sm font-medium text-base-content/60">Još nema ponuda</p>
            <p className="text-xs text-base-content/45 mt-1 max-w-xs mx-auto">
              Kad neko pošalje ponudu, ovdje će se pojaviti kao kartica s cijenom i porukom.
            </p>
          </div>
        ) : (
          sortedOffers.map((offer) => {
            const meta = statusMeta(offer.status);
            const isWorker = currentUserId === offer.workerId;
            const workerName = [offer.worker?.ime, offer.worker?.prezime].filter(Boolean).join(" ") || "Korisnik";
            const img = offer.worker?.imageUrl;

            return (
              <article
                key={offer.id}
                className="group rounded-2xl border border-base-content/8 bg-base-100 p-4 shadow-sm transition-[box-shadow,border-color] hover:shadow-md hover:border-base-content/12"
              >
                <div className="flex gap-4">
                  <div className="avatar shrink-0">
                    <div className="w-12 h-12 rounded-full ring-2 ring-base-200 ring-offset-2 ring-offset-base-100">
                      {img ? (
                        <img src={img} alt="" className="object-cover" />
                      ) : (
                        <div className="bg-base-300 flex h-full w-full items-center justify-center text-sm font-semibold text-base-content/50">
                          {workerName.charAt(0)}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2 gap-y-1">
                      <div>
                        <p className="font-semibold text-base-content leading-tight">{workerName}</p>
                        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-base-content/45">
                          <span className="inline-flex items-center gap-1">
                            <ClockIcon className="size-3 shrink-0" />
                            {timeAgo(offer.createdAt)}
                          </span>
                          <span className={`badge badge-sm ${meta.className} font-normal normal-case`}>
                            {meta.label}
                          </span>
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-[10px] font-medium uppercase tracking-wider text-base-content/40">
                          Ponuda
                        </p>
                        <p className="text-xl font-bold tabular-nums text-success leading-none mt-0.5">
                          {offer.price}{" "}
                          <span className="text-sm font-semibold text-base-content/50">KM</span>
                        </p>
                      </div>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-base-content/75 whitespace-pre-wrap">
                      {offer.message}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-base-content/6 pt-3">
                      {isTaskOwner && offer.status === "pending" && (
                        <>
                          <button
                            type="button"
                            onClick={() => acceptOffer.mutate({ offerId: offer.id })}
                            className="btn btn-success btn-sm rounded-full gap-1.5 px-4"
                            disabled={acceptOffer.isPending || rejectOffer.isPending}
                          >
                            <CheckIcon className="size-3.5" />
                            Prihvati
                          </button>
                          <button
                            type="button"
                            onClick={() => rejectOffer.mutate({ offerId: offer.id })}
                            className="btn btn-outline btn-sm rounded-full gap-1.5 px-4 border-base-content/20"
                            disabled={acceptOffer.isPending || rejectOffer.isPending}
                          >
                            <XIcon className="size-3.5" />
                            Odbij
                          </button>
                        </>
                      )}

                      {isWorker && offer.status === "pending" && (
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm("Obriši ovu ponudu?")) {
                              deleteOffer.mutate({ offerId: offer.id });
                            }
                          }}
                          className="btn btn-ghost btn-sm rounded-full gap-1 text-error hover:bg-error/10"
                          disabled={deleteOffer.isPending}
                        >
                          {deleteOffer.isPending ? (
                            <span className="loading loading-spinner loading-xs" />
                          ) : (
                            <Trash2Icon className="size-3.5" />
                          )}
                          Obriši ponudu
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
