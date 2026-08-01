import { useTranslation } from "react-i18next";

export default function CreatorRules() {
    const { t } = useTranslation();

    return (
        <div className="p-6 max-w-xl mx-auto">
            <h1 className="text-2xl font-bold mb-4">{t("creatorRules.title")}</h1>

            <p className="mb-4 text-gray-700">{t("creatorRules.intro")}</p>

            <ul className="list-disc pl-6 space-y-2 mb-6">
                <li>{t("creatorRules.rules.1")}</li>
                <li>{t("creatorRules.rules.2")}</li>
                <li>{t("creatorRules.rules.3")}</li>
                <li>{t("creatorRules.rules.4")}</li>
                <li>{t("creatorRules.rules.5")}</li>
            </ul>

            <p className="mb-6 text-sm text-gray-500">{t("creatorRules.notice")}</p>

            <button
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                onClick={() => {
                    window.location.href = "/creator/dashboard";
                }}
            >
                {t("creatorRules.acceptButton")}
            </button>
        </div>
    );
}