import { Phone, Mail, MapPin, Clock } from 'lucide-react'

export const metadata = { title: 'Contact' }

export default function ContactPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-black text-gray-900 mb-2">Contactez-nous</h1>
      <p className="text-gray-500 mb-8">Notre équipe est disponible pour vous aider</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Contact info */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-100 p-5 flex items-start gap-4">
            <div className="bg-yellow-50 text-[#f5c200] rounded-lg p-3">
              <Phone className="h-5 w-5" />
            </div>
            <div>
              <div className="font-semibold text-gray-800">Téléphone</div>
              <a href="tel:+21671000000" className="text-gray-600 hover:text-[#f5c200]">71 000 000</a>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 p-5 flex items-start gap-4">
            <div className="bg-yellow-50 text-[#f5c200] rounded-lg p-3">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <div className="font-semibold text-gray-800">Email</div>
              <a href="mailto:contact@autopiecestn.com" className="text-gray-600 hover:text-[#f5c200]">
                contact@autopiecestn.com
              </a>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 p-5 flex items-start gap-4">
            <div className="bg-yellow-50 text-[#f5c200] rounded-lg p-3">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <div className="font-semibold text-gray-800">Adresse</div>
              <div className="text-gray-600">Votre adresse, Ville, Tunisie</div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 p-5 flex items-start gap-4">
            <div className="bg-yellow-50 text-[#f5c200] rounded-lg p-3">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <div className="font-semibold text-gray-800">Horaires</div>
              <div className="text-gray-600">Lundi – Samedi : 8h00 – 18h00</div>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h2 className="font-bold text-gray-800 mb-5">Envoyez-nous un message</h2>
          <form className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Nom</label>
                <input type="text" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]" placeholder="Votre nom" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Téléphone</label>
                <input type="tel" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]" placeholder="XX XXX XXX" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Email</label>
              <input type="email" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200]" placeholder="votre@email.com" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Message</label>
              <textarea rows={4} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c200] resize-none" placeholder="Votre message..."></textarea>
            </div>
            <button
              type="submit"
              className="w-full bg-[#f5c200] text-black py-3 rounded-lg font-bold hover:bg-yellow-500 transition-colors"
            >
              Envoyer le message
            </button>
          </form>
        </div>
      </div>

      {/* Map */}
      <div className="mt-8 rounded-xl overflow-hidden border border-gray-100 shadow-sm">
        <div className="bg-white px-5 py-3 border-b border-gray-100 flex items-center gap-2">
          <MapPin className="h-4 w-4 text-[#f5c200]" />
          <span className="font-semibold text-gray-800 text-sm">Notre localisation</span>
        </div>
        <iframe
          src="https://maps.google.com/maps?q=Tunis,Tunisia&t=&z=13&ie=UTF8&iwloc=&output=embed"
          width="100%"
          height="380"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title="Localisation TAXI 86"
        />
      </div>
    </div>
  )
}
