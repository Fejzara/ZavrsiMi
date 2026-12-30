import {db} from "./index";
import {eq} from "drizzle-orm";
import 
{   
    users,
    tasks,
    offers,
    reviews,
    messages,
    badges,
    userBadges,
    type NewUser,
    type NewMessage,
    type NewBadge,
    type NewOffer,
    type NewReview,
    type NewTask,
    type NewUserBadge

} from "./schema";


// user queries

export const createUser= async( data: NewUser) => 
{   const[user] = await db.insert(users).values(data).returning();
    return user;
};


export const getUserById = async (id:string)=> {
    return db.query.users.findFirst({where: eq(users.id,id)});
};


export const updateUser = async(id:string,data:Partial <NewUser>) =>{
 const [user] = await db.update(users).set(data).where(eq(users.id,id)).returning();
return user;
};

//upsert create or update
export const upsertUser = async(data:NewUser)=> {
  const [user] = await db.insert(users).values(data).onConflictDoUpdate({
    target: users.id,
    set: data
  }).returning();
  return user;
};

// Task queries

export const createTask = async (data: NewTask) => {
    const [task] = await db.insert(tasks).values(data).returning();
    return task;
};

export const getTaskById = async (id: string) => {
    return db.query.tasks.findFirst({ 
        where: eq(tasks.id, id),
        with: {
            poster: true,
            offers: {
                with: {
                    worker: true
                }
            }
        }
    });
};
export const getAllTasks = async () => {
    return db.query.tasks.findMany({
        with: {
            poster: true,
            offers: {
                with: {
                    worker: true
                }
            },
        }
    });
};
export const getTasksByPosterId = async (posterId: string) => {
    return db.query.tasks.findMany({ where: eq(tasks.posterId, posterId) });
};

export const getTasksByAssignedTo = async (userId: string) => {
    return db.query.tasks.findMany({ where: eq(tasks.assignedTo, userId) });
};

export const updateTask = async (id: string, data: Partial<NewTask>) => {
    const [task] = await db.update(tasks).set(data).where(eq(tasks.id, id)).returning();
    return task;
};

export const deleteTask = async (id: string) => {
    const [task] = await db.delete(tasks).where(eq(tasks.id, id)).returning();
    return task;
};
export const completeTask = async (id: string) => {
    const [task] = await db.update(tasks).set({ status: "completed" }).where(eq(tasks.id, id)).returning();
    return task;
}

// Offer queries

export const createOffer = async (data: NewOffer) => {
    const [offer] = await db.insert(offers).values(data).returning();
    return offer;
};

export const getOfferById = async (id: string) => {
    return db.query.offers.findFirst({ where: eq(offers.id, id) });
};

export const getOffersByTaskId = async (taskId: string) => {
    return db.query.offers.findMany({ where: eq(offers.taskId, taskId) });
};

export const getOffersByWorkerId = async (workerId: string) => {
    return db.query.offers.findMany({ where: eq(offers.workerId, workerId) });
};

export const updateOffer = async (id: string, data: Partial<NewOffer>) => {
    const [offer] = await db.update(offers).set(data).where(eq(offers.id, id)).returning();
    return offer;
};

export const deleteOffer = async (id: string) => {
    const [offer] = await db.delete(offers).where(eq(offers.id, id)).returning();
    return offer;
};

// Review queries

export const createReview = async (data: NewReview) => {
    const [review] = await db.insert(reviews).values(data).returning();
    return review;
};

export const getReviewById = async (id: string) => {
    return db.query.reviews.findFirst({ where: eq(reviews.id, id) });
};

export const getReviewsByRevieweeId = async (revieweeId: string) => {
    return db.query.reviews.findMany({ where: eq(reviews.revieweeId, revieweeId) });
};

export const getReviewsByTaskId = async (taskId: string) => {
    return db.query.reviews.findMany({ where: eq(reviews.taskId, taskId) });
};

// Message queries

export const createMessage = async (data: NewMessage) => {
    const [message] = await db.insert(messages).values(data).returning();
    return message;
};

export const getMessageById = async (id: string) => {
    return db.query.messages.findFirst({ where: eq(messages.id, id) });
};

export const getMessagesByTaskId = async (taskId: string) => {
    return db.query.messages.findMany({ where: eq(messages.taskId, taskId) });
};

export const getMessagesBySenderId = async (senderId: string) => {
    return db.query.messages.findMany({ where: eq(messages.senderId, senderId) });
};

export const getMessagesByReceiverId = async (receiverId: string) => {
    return db.query.messages.findMany({ where: eq(messages.receiverId, receiverId) });
};

// Badge queries

export const createBadge = async (data: NewBadge) => {
    const [badge] = await db.insert(badges).values(data).returning();
    return badge;
};

export const getBadgeById = async (id: string) => {
    return db.query.badges.findFirst({ where: eq(badges.id, id) });
};

export const getAllBadges = async () => {
    return db.query.badges.findMany();
};

// UserBadge queries

export const createUserBadge = async (data: NewUserBadge) => {
    const [userBadge] = await db.insert(userBadges).values(data).returning();
    return userBadge;

//     Drizzle automatski generiše `NewUserBadge` tip iz tvoje scheme:

// ```ts
// export type NewUserBadge = typeof userBadges.$inferInsert;
// ```

// `$inferInsert` gleda u `userBadges` tabelu i kreira tip sa svim kolonama koje su potrebne za insert. Tvoja tabela ima:

// ```ts
// export const userBadges = pgTable("user_badges", {
//   id: uuid("id").defaultRandom().primaryKey(),  // opcionalno - baza sama generiše
//   userId: text("user_id").notNull(),            // obavezno
//   badgeId: uuid("badge_id").notNull(),          // obavezno
//   earnedAt: timestamp("earned_at").defaultNow() // opcionalno - baza sama generiše
// });
// ```

// Pa `NewUserBadge` izgleda ovako:
// ```ts
// {
//   userId: string;   // obavezno
//   badgeId: string;  // obavezno
//   id?: string;      // opcionalno
//   earnedAt?: Date;  // opcionalno
// }
// ```

// Kada TypeScript vidi `data: NewUserBadge` — zna tačno koja polja su obavezna i koja su opcionalna. Ako zaboraviš `userId` ili `badgeId`, TypeScript će ti javiti grešku još prije nego pokreneš kod.
}; // ovo mi sluzi da dodjelim badge korisniku.
export const deleteUserBadge = async (id:string) => {
    const [userBadge] = await db.delete(userBadges).where(eq(userBadges.id, id)).returning();
    return userBadge;
} // ovo mi sluzi da izbrisem vezu odredjenog korisnika sa badgeom,tj da mu skinem badge.
export const getUserBadgesByUserId = async (userId: string) => {
    return db.query.userBadges.findMany({ 
        where: eq(userBadges.userId, userId),
    with: { badge: true}
    //Ovo koristimo isto ko u C# npr .Include da mozemo da koristimo i atribute tabele badge koja je povezana sa tim korisnikom preko manytomany veze userBadges
});
};




