import { Wrench } from "lucide-react";

function ServiceRecordsPage() {
    return (
        <>
            <section className="page-heading">
                <div>
                    <p className="eyebrow">MAINTENANCE</p>
                    <h1>Service Records</h1>
                    <p>Track active repairs, completed work and device returns.</p>
                </div>
            </section>

            <section className="panel placeholder-panel">
                <div className="placeholder-icon">
                    <Wrench size={28} />
                </div>

                <h2>Service workflow is ready</h2>
                <p>
                    The service record interface will be connected to the completed
                    maintenance backend in the next step.
                </p>
            </section>
        </>
    );
}

export default ServiceRecordsPage;