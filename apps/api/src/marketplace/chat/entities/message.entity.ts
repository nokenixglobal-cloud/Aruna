//==================================================================
// D:\aruna\apps\api\src\marketplace\chat\entities\message.entity.ts
//==================================================================

import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, ManyToOne, JoinColumn
} from "typeorm";
import { Conversation } from "./conversation.entity";

@Entity({ schema: "marketplace", name: "messages" })
export class Message {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  conversation_id: string;

  @ManyToOne(() => Conversation, (c) => c.messages, { onDelete: "CASCADE" })
  @JoinColumn({ name: "conversation_id" })
  conversation: Conversation;

  @Column("uuid")
  sender_id: string;

  @Column({ default: "text" })
  message_type: string;

  @Column("text")
  content: string;

  @CreateDateColumn()
  created_at: Date;

  @Column({ default: false })
  is_deleted: boolean;

  @Column({ default: false })
  is_read: boolean;  
}
