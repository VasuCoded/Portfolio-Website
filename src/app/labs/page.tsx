"use client";

import "./labs.css";
import Reveal from "@/components/Reveal";
import Footer from "@/components/Footer";
import ChannelHeader from "@/components/ChannelHeader";
import LabBoard from "@/components/labs/LabBoard";

export default function Labs() {
  return (
    <>
      <ChannelHeader name="labs" topic="everything I keep running, read live off the machines" />
      <div className="content-inner">
        <Reveal>
          <p className="lab-intro">
            Two free Oracle VMs, a friend&apos;s Minecraft box, and the bots that live between them. One VM does nothing
            but watch the rest: it checks everything every two minutes, and this page reads its notebook.
          </p>
        </Reveal>
        <LabBoard />
        <Footer />
      </div>
    </>
  );
}
