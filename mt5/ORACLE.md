# Serveur de copie MT5 gratuit — Oracle Cloud Always Free

Ce serveur fait tourner un terminal MetaTrader 5 pour chaque compte ajouté dans FOMO.DESK.
Les utilisateurs n'installent rien : ils saisissent leur compte dans le SaaS et c'est tout.

## 1. Créer la machine (une seule fois, environ 15 min)

1. Créez un compte sur **cloud.oracle.com** (« Start for free »).
   - Oracle demande une carte bancaire pour vérifier votre identité, mais ne la débite pas tant que vous restez sur les offres « Always Free ».
   - Choisissez une région proche, par exemple Paris ou Frankfurt. Elle ne pourra plus être changée.
2. Allez dans **Compute › Instances › Create instance** et réglez :
   - **Image** : Canonical **Ubuntu 22.04** ;
   - **Shape** : *Change shape* › **Virtual machine › Specialty and previous generation › VM.Standard.E2.1.Micro**. C'est la machine marquée *Always Free-eligible*, en x86. N'utilisez pas Ampere (ARM) : MetaTrader 5 n'y fonctionne pas.
   - **SSH keys** : cliquez sur *Generate a key pair for me* puis **Save private key**. Gardez ce fichier `.key`.
   - Cliquez sur **Create**. Notez la **Public IP address** de l'instance.

## 2. Installer le serveur de copie (une commande)

Depuis le Terminal de votre Mac :

```bash
chmod 600 ~/Downloads/ssh-key-*.key
ssh -i ~/Downloads/ssh-key-*.key ubuntu@IP_PUBLIQUE
```

Puis, une fois connecté à la machine Oracle, lancez la commande suivante en remplaçant JETON par la valeur de `PROVISIONER_TOKEN`. Ce jeton se trouve dans `~/.fomo-provisioner.env` sur votre Mac et sur Vercel.

```bash
curl -fsSL https://faucondev-fomodesk.157-180-44-243.sslip.io/mt5/oracle-setup.sh | bash -s -- JETON
```

L'installation dure 10 à 20 minutes. Elle installe la mémoire d'échange, Wine, un écran virtuel, MetaTrader 5 et le provisionneur en service : il redémarre seul et se lance avec la machine.

## 3. Utilisation

- **Ajouter un compte** : dans FOMO.DESK › Suivi & placements › Mes comptes MT5, saisissez le numéro, le serveur, le mot de passe et le rôle. Le terminal hébergé démarre en moins d'une minute et l'état apparaît devant le compte (☁).
- **Suivre le serveur** : `sudo journalctl -u fomo-provisioner -f`
- **Ajouter un courtier inconnu** (message « serveur du courtier introuvable ») :
  1. sur un ordinateur, connectez-vous une fois à ce courtier dans MetaTrader 5 ;
  2. copiez son fichier `config/servers.dat` dans `~/fomo-mt5/mt5-template/drive_c/Program Files/MetaTrader 5/config/` sur la machine Oracle (par exemple avec `scp`) ;
  3. lancez `sudo systemctl restart fomo-provisioner`.
  Tous les comptes de ce courtier fonctionnent ensuite.

## Limites de l'offre gratuite

- La machine Always Free x86 a 1 Go de mémoire et 4 Go d'échange. Comptez **2 à 3 comptes** en continu. Au-delà, il faut une deuxième machine gratuite (2 par compte Oracle) ou un VPS payant.
- Oracle peut récupérer une instance gratuite jugée « inactive », c'est-à-dire avec un processeur sous 20 % pendant 7 jours. Des terminaux MT5 au repos peuvent rester sous ce seuil. Pour l'éviter, passez le compte Oracle en « Pay As You Go » : les ressources Always Free restent gratuites et les instances ne sont plus récupérées.
