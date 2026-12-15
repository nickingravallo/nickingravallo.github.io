const ukgTracks = [
  'https://youtu.be/nMULZgdJL3E?si=lePsxcINEjQxMJGz',
  'https://youtu.be/swypbOyl7bU?si=1ToEES3zLzcKH24u',
  'https://youtu.be/XggVTK0fTvM?si=k8Xhl_qZNJZpKtFw',
  'https://youtu.be/lFepVrDC4zg?si=RNUDXh1sxy6MtuRY',
  'https://youtu.be/iKcDny3K5Rg?si=OzGcb-VgMHWNO6KL',
  'https://youtu.be/H9zwZIe5T94?si=O9vu7LdUolUvRFm-'
];

document.getElementById('random-ukg').addEventListener('click', () => {
  const track = ukgTracks[Math.floor(Math.random() * ukgTracks.length)];
  window.open(track, '_blank', 'noopener,noreferrer');
});
